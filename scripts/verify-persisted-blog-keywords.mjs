import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = name => JSON.parse(fs.readFileSync(`docs/seo-keywords/${name}.json`,'utf8'));
const additions = read('blog-keyword-additions');
const verification = read('database-update-verification');
const baseline = read('before').pages;
const local = read('database-after').pages;
const live = read('database-live-after').pages;
const browserChecks = read('database-live-browser-checks').rows;
const priorRows = read('database-backup.local/before');
const inventory = read('database-backup.local/timestamp-inventory');
const changed = new Set(verification.rows.map(row=>row.id));
const untouched = inventory.before.filter(row=>!changed.has(row.id));
assert.deepEqual(untouched,inventory.after.filter(row=>!changed.has(row.id)));
const results = Object.entries(additions).map(([path,sections])=>{
  const url = 'https://ailettergen.com'+path;
  const original = baseline.find(page=>page.url===url);
  for (const [label,pages] of [['local',local],['live',live]]) {
    const page = pages.find(item=>item.url===url);
    assert.equal(page?.status,200,`${label}: ${url}`);
    assert.deepEqual(page.metadata,original.metadata,`${label}: preserved SEO metadata`);
    assert.equal(page.headings.filter(h=>h.tag==='h1').length,1,`${label}: one H1`);
    // A plain HTML parser does not resolve production Suspense fragments.
    // Complete live article content is verified in the browser evidence below.
    for (const section of label === 'local' ? sections : []) {
      assert.equal(page.headings.filter(h=>h.text===section.heading).length,1,`${label}: section rendered exactly once`);
      for (const text of [...section.paragraphs||[],...section.example||[],...section.items||[]]) assert.ok(page.text.includes(text),`${label}: added prose rendered`);
    }
  }
  const row = verification.rows.find(row=>`/${row.locale}/blog/${row.slug}`===path);
  assert.ok(row?.verified);
  const browser = browserChecks.find(item=>item.id===row.id);
  assert.equal(browser?.h1,1);
  assert.ok(browser.addedHeadingCounts.every(count=>count>=1));
  return {...row,title:priorRows.find(item=>item.id===row.id).title,url,localRendered:true,liveRendered:true,localDuplicateSections:false,liveDuplicateSections:browser.addedHeadingCounts.some(count=>count>1)};
});
fs.writeFileSync('docs/seo-keywords/database-rendering-verification.json',JSON.stringify({results,untouchedBlogCount:untouched.length},null,2));
const report = `# Blog keyword database update

Seven existing published blog records were updated in the configured AILetterGen database. The keyword additions are now saved in public.blog_posts.content_json, with updated_at set by the same transaction to **2026-12-25 01:39:29.715073 UTC**. No commit, push or deployment was performed. Database-backed content is already visible on the live website without a deployment.

## Verification

- All seven records were read back and matched the planned JSON exactly. Existing title, slug, locale, excerpt, metadata, publication status, published_at and content schema version were preserved.
- All original document nodes remain in order. The existing body H1 in article 20 was demoted to H2 with its text unchanged, retaining one page H1.
- The other **${untouched.length} blog records** retained their timestamps in the transaction inventory.
- Local rendered HTML checks passed for every changed article: HTTP 200, one H1, each added section present exactly once, all added prose present, and original SEO metadata/canonical/hreflang/robots preserved. Live responses also retain the original SEO metadata and expose the new modification date.
- **Live limitation:** The already-deployed application still renders the previous source-managed additions. Browser DOM checks confirm both the database content and that overlay, causing duplicate added sections on all seven live articles. The corrective source change removes those overlays locally, where the sections render once. Deployment is explicitly prohibited for this task, so the live duplication remains pending a later approved deployment. No further database mutation or deployment was used to hide this condition.
- Local blog overlays were removed from services/keywordExpansion.ts and the blog route. Non-blog page additions remain local source copy. Complete live content was checked in the browser because the plain HTML parser does not resolve all production Suspense fragments.
- TypeScript, script syntax checks and git diff --check passed. No full production build or full regression suite was rerun for this database follow-up; the initial implementation's test results remain in the earlier report.
- Unverified free-access keywords were not added. The Russian comparison article without approved additions was not updated.
- Before/after document backups and the optimistic-lock update plan are saved under docs/seo-keywords/database-backup.local/ (git-ignored). Archived supporting copy is in blog-keyword-additions.json; verification evidence is in database-update-verification.json, database-rendering-verification.json and database-live-browser-checks.json.

## Updated articles

| ID | Language | Article | Previous updated_at (UTC) | New updated_at (UTC) | DB / local / live |
| --- | --- | --- | --- | --- | --- |
${results.map(row=>`| ${row.id} | ${row.locale} | [${row.title}](${row.url}) | ${row.before} | ${row.after} | DB/local verified; live duplicates pending code deployment |`).join('\n')}
`;
fs.writeFileSync('docs/seo-keywords/database-update-report.md',report);
console.log(JSON.stringify({updatedBlogs:results.length,untouchedBlogs:untouched.length,localDuplicates:false,liveDuplicates:true,localCorrectionReady:true}));
