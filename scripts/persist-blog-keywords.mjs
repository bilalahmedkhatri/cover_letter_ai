import fs from 'node:fs';
import { resolve, extname } from 'node:path';
import { registerHooks } from 'node:module';
import ts from 'typescript';
import { neon } from '@neondatabase/serverless';
import assert from 'node:assert/strict';
import { buildUpdate } from './update-blog-data.mjs';

// Reuse the app's document validator without loading the Next.js runtime.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !extname(specifier)) {
      const candidate = new URL(specifier + '.ts', context.parentURL);
      if (fs.existsSync(candidate)) return next(candidate.href, context);
    }
    return next(specifier, context);
  },
});
const { validateDocument } = await import('../lib/blog/core/document.ts');
const mode = process.argv[2] || 'prepare';
assert.ok(['prepare', 'apply', 'verify'].includes(mode));
process.loadEnvFile('.env.local');
const connection = process.env.BLOG_DATABASE_URL || process.env.DATABASE_URL;
assert.ok(connection, 'Configured blog database is required');
const endpoint = new URL(connection);
const sql = neon(connection);
const directory = 'docs/seo-keywords/database-backup.local';
const planFile = `${directory}/plan.json`;
const additionsFile = 'docs/seo-keywords/blog-keyword-additions.json';
const paragraph = value => ({type:'paragraph',content:[{type:'text',text:value}]});
const normalizeHeadings = node => ({...node,
  ...(node.type === 'heading' && node.attrs?.level === 1 ? {attrs:{...node.attrs,level:2}} : {}),
  ...(node.content ? {content:node.content.map(normalizeHeadings)} : {}),
});
function nodesFor(sections) {
  return sections.flatMap(section => [
    {type:'heading',attrs:{level:2},content:[{type:'text',text:section.heading}]},
    ...(section.paragraphs || []).map(paragraph),
    ...(section.example ? [{type:'blockquote',content:section.example.map(paragraph)}] : []),
    ...(section.items ? [{type:'bulletList',content:section.items.map(item=>({type:'listItem',content:[paragraph(item)]}))}] : []),
    ...(section.links || []).map(link=>({type:'paragraph',content:[{type:'text',text:link.label,marks:[{type:'link',attrs:{href:link.href}}]}]})),
  ]);
}
async function readRows(paths) {
  const rows = await sql.query(`SELECT id, locale, slug, title, excerpt, content_json, content_schema_version,
    metadata_json, status, published_at, updated_at, updated_at::text AS expected_updated_at
    FROM public.blog_posts WHERE ('/' || locale || '/blog/' || slug) = ANY($1::text[]) ORDER BY id`, [paths]);
  return JSON.parse(JSON.stringify(rows));
}
try {
  const [identity] = await sql.query("SELECT current_database() AS database, has_table_privilege(current_user, 'public.blog_posts', 'UPDATE') AS can_update");
  console.log(JSON.stringify({target:{host:endpoint.hostname,database:identity.database},mode,canUpdate:identity.can_update}));
  if (mode === 'prepare') {
    assert.ok(!fs.existsSync(planFile), 'Existing plan must be verified rather than overwritten');
    const source = fs.readFileSync('services/keywordExpansion.ts','utf8');
    const compiled = ts.transpileModule(source.replace("import 'server-only';",''),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
    const {keywordExpansion} = await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
    const additions = Object.fromEntries(Object.entries(keywordExpansion).filter(([path])=>path.includes('/blog/')));
    assert.equal(Object.keys(additions).length,7);
    const rows = await readRows(Object.keys(additions));
    assert.equal(rows.length,Object.keys(additions).length,'Every locale/slug must resolve exactly once');
    const updates = [];
    for (const row of rows) {
      assert.equal(row.status,'published');
      assert.ok(validateDocument(row.content_json,row.content_schema_version),`Invalid existing document ${row.id}`);
      const path = `/${row.locale}/blog/${row.slug}`;
      const appended = nodesFor(additions[path]);
      const normalized = normalizeHeadings(row.content_json);
      const text = JSON.stringify(row.content_json);
      const alreadyPresent = appended.every(node=>text.includes(JSON.stringify(node)));
      const content = alreadyPresent ? normalized : {...normalized,content:[...normalized.content,...appended]};
      assert.ok(validateDocument(content,row.content_schema_version),`Invalid proposed document ${row.id}`);
      if (JSON.stringify(content) !== JSON.stringify(row.content_json)) {
        updates.push({table:'blog_posts',id:row.id,expected_updated_at:row.expected_updated_at,set:{content_json:content}});
      }
    }
    fs.mkdirSync(directory,{recursive:true});
    fs.writeFileSync(`${directory}/before.json`,JSON.stringify(rows,null,2));
    fs.writeFileSync(planFile,JSON.stringify({target:{host:endpoint.hostname,database:identity.database},updates},null,2));
    fs.writeFileSync(additionsFile,JSON.stringify(additions,null,2));
    console.log(JSON.stringify({matched:rows.map(row=>({id:row.id,locale:row.locale,slug:row.slug,updated_at:row.expected_updated_at})),proposedChanges:updates.length},null,2));
  } else {
    const plan = JSON.parse(fs.readFileSync(planFile,'utf8'));
    assert.equal(plan.target.host,endpoint.hostname);
    assert.equal(plan.target.database,identity.database);
    const before = JSON.parse(fs.readFileSync(`${directory}/before.json`,'utf8'));
    if (mode === 'apply') {
      assert.equal(identity.can_update,true,'Configured role cannot update blog_posts');
      const current = await readRows(before.map(row=>`/${row.locale}/blog/${row.slug}`));
      assert.deepEqual(current,before,'Records changed since preparation; refusing stale update');
      const mutations = plan.updates.map(buildUpdate);
      const inventory = 'SELECT id, updated_at::text AS updated_at FROM public.blog_posts ORDER BY id';
      const result = await sql.transaction([
        sql.query(inventory),
        ...mutations.map(update=>sql.query(update.sql,update.values)),
        sql.query(inventory),
      ]);
      assert.ok(result.slice(1,-1).every(rows=>rows[0]?.applied===1));
      const changedIds = new Set(mutations.map(update=>update.id));
      assert.deepEqual(result[0].filter(row=>!changedIds.has(row.id)),result.at(-1).filter(row=>!changedIds.has(row.id)),'Untargeted timestamps preserved');
      fs.writeFileSync(`${directory}/timestamp-inventory.json`,JSON.stringify({before:result[0],after:result.at(-1)},null,2));
    }
    const after = await readRows(before.map(row=>`/${row.locale}/blog/${row.slug}`));
    const verified = after.map(row=>{
      const prior = before.find(item=>item.id===row.id);
      const update = plan.updates.find(item=>item.id===row.id);
      assert.ok(prior);
      for (const key of ['locale','slug','title','excerpt','metadata_json','status','published_at','content_schema_version']) assert.deepEqual(row[key],prior[key],`${row.id}: preserved ${key}`);
      assert.deepEqual(row.content_json,update?.set.content_json || prior.content_json,`${row.id}: saved document`);
      assert.ok(validateDocument(row.content_json,row.content_schema_version));
      const prefix = row.content_json.content.slice(0,prior.content_json.content.length);
      assert.deepEqual(prefix,normalizeHeadings(prior.content_json).content,`${row.id}: original content preserved`);
      if (update) assert.ok(new Date(row.updated_at)>new Date(prior.updated_at),`${row.id}: updated_at advanced`);
      else assert.equal(row.updated_at,prior.updated_at);
      return {id:row.id,locale:row.locale,slug:row.slug,changed:!!update,before:prior.expected_updated_at,after:row.expected_updated_at,verified:true};
    });
    assert.equal(after.length,before.length);
    fs.writeFileSync(`${directory}/after.json`,JSON.stringify(after,null,2));
    fs.writeFileSync('docs/seo-keywords/database-update-verification.json',JSON.stringify({verifiedAt:new Date().toISOString(),rows:verified},null,2));
    console.log(JSON.stringify({verified},null,2));
  }
} catch(error) {
  // Driver errors may contain connection details; never emit their raw message.
  console.error(error.code ? {code:error.code} : {error:error.message});
  process.exitCode = 1;
}
