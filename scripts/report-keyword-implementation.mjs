import fs from 'node:fs';
import assert from 'node:assert/strict';

const read = name => JSON.parse(fs.readFileSync(`docs/seo-keywords/${name}.json`, 'utf8'));
const reference = read('workbook-reference');
const before = read('before').pages;
const after = read('after').pages;
const lower = text => (text || '').normalize('NFC').toLocaleLowerCase();
const contains = (text, phrase) => lower(text).includes(lower(phrase));
const pageText = page => [page.metadata.title, page.metadata.description, page.text].join(' ');
const natural = {
  11:'как написать сопроводительное письмо', 12:'как составить сопроводительное письмо',
  15:'что писать в сопроводительном письме', 19:'хорошее сопроводительное письмо',
  24:'образец сопроводительного письма', 25:'примеры сопроводительных писем',
  26:'Ниже — вымышленный образец сопроводительного письма', 30:'Пример на русском',
  31:'идеальное сопроводительное письмо', 32:'пример написания сопроводительного письма',
  33:'пример написания сопроводительного письма', 37:'примеры сопроводительных писем',
  41:'AI cover letter generator', 45:'job application email', 47:'fill-in template', 54:'gerador de carta de apresentação',
  56:'генератор деловых писем', 58:'искусственный интеллект для написания деловых писем',
  59:'написать деловое письмо с помощью ИИ', 62:'Нейросеть для написания деловых писем',
  64:'написать деловое письмо с помощью ИИ', 67:'написать письмо с помощью ИИ',
  68:'написать письмо с помощью ИИ', 71:'написать письмо с помощью ИИ',
  74:'написать письмо с помощью ИИ', 76:'написать письмо онлайн',
  77:'Просьба к нейросети составить письмо', 91:'Use AI to help write a letter', 96:'AI letter writer',
};
const reviewIds = new Set([87,88,89,90,97,98]);
const checks = after.map(page => {
  const prior = before.find(item => item.url === page.url);
  assert.equal(page.status, 200, page.url);
  assert.deepEqual(page.metadata, prior.metadata, `Metadata preservation: ${page.url}`);
  assert.deepEqual(page.schema, prior.schema, `Schema preservation: ${page.url}`);
  assert.equal(page.originalText, prior.text, `Original rendered text: ${page.url}`);
  assert.equal(page.headings.filter(h => h.tag === 'h1').length, 1, `Single H1: ${page.url}`);
  assert.ok(prior.headings.every(h => page.headings.some(item => item.text === h.text)), `Heading text: ${page.url}`);
  assert.ok(prior.links.every(link => page.links.some(item => item.href === link.href && item.text === link.text)), `Links: ${page.url}`);
  assert.equal(decodeURI(page.metadata.canonical), decodeURI(page.url));
  assert.ok(!page.metadata.robots.some(value => /noindex|nofollow/.test(value)));
  return {url:page.url,status:page.status,metadataPreserved:true,structuredDataPreserved:true,originalTextPreserved:true,linksPreserved:true,headingTextPreserved:true,h1:1,canonical:page.metadata.canonical,robots:page.metadata.robots,hreflangCount:page.metadata.hreflang.length};
});
assert.equal(reference['100 Keywords'].length, 100);
assert.equal(reference['Page Plan'].length, 17);
const rows = reference['100 Keywords'].map(row => {
  const id = row['S. No.'];
  const prior = before.find(p => p.url === row['Target Page URL']);
  const page = after.find(p => p.url === row['Target Page URL']);
  const keyword = row['Secondary Keyword'] || row['Primary Keyword'];
  const equivalent = natural[id] || keyword;
  const review = reviewIds.has(id);
  if (!review) assert.ok(contains(pageText(page), equivalent), `Rendered keyword/equivalent missing: ${id} ${equivalent}`);
  const status = review ? 'Requires Review' : contains(pageText(prior), equivalent) ? 'Already Present' : 'Implemented';
  let placement;
  if (review) placement = 'Not added: current free access, account eligibility and limits have not been verified. Alternative: retain the existing access/pricing guidance and add a dated FAQ only after those conditions are confirmed.';
  else if (contains(page.metadata.title, equivalent)) placement = 'Existing meta title';
  else if (contains(page.metadata.description, equivalent)) placement = 'Existing meta description';
  else {
    const match = page.placements.find(item => contains(item.text, equivalent));
    placement = match ? `${match.tag.toUpperCase()}: ${match.text.length > 240 ? match.text.slice(Math.max(0,lower(match.text).indexOf(lower(equivalent))-45),Math.max(0,lower(match.text).indexOf(lower(equivalent))-45)+240)+'…' : match.text}` : `Rendered body: ${equivalent}`;
  }
  return {
    ID:id,Priority:row.Priority,'Target page URL':row['Target Page URL'],Language:row.Language,
    'Primary keyword':row['Primary Keyword'],'Secondary keyword':row['Secondary Keyword'],
    'Actual placement':placement,'Implementation status':status,
    'Modified file':status === 'Implemented' ? 'services/keywordExpansion.ts' : 'None for this row',
    'Existing keywords preserved':'Yes',
    'Verification result':review ? 'Page protection checks passed; free keyword withheld pending verification' : `HTTP 200; rendered ${natural[id] ? 'natural variant' : 'exact phrase'} verified; one H1; metadata/canonical/hreflang/robots/schema preserved`,
    'Rendered wording':review ? '' : equivalent,
    'Matching note':natural[id] ? 'Natural grammar, accent or word-order variant; the raw query is not forced verbatim. This is intent coverage, not an exact-match claim.' : review ? 'Unverified free-access intent' : 'Case-insensitive exact phrase',
  };
});
const summary = Object.fromEntries(['Implemented','Already Present','Requires Review'].map(status=>[status,rows.filter(row=>row['Implementation status']===status).length]));
fs.writeFileSync('docs/seo-keywords/verification.json', JSON.stringify({summary,pageChecks:checks,rows},null,2));
const columns = Object.keys(rows[0]);
const csvCell = value => '"'+String(value ?? '').replaceAll('"','""')+'"';
fs.writeFileSync('docs/seo-keywords/implementation.csv','\uFEFF'+[columns,...rows.map(row=>columns.map(col=>row[col]))].map(line=>line.map(csvCell).join(',')).join('\r\n'));
const cell = value => String(value ?? '').replaceAll('|','\\|').replaceAll('\n',' ');
const table = (cols, data) => ['| '+cols.map(cell).join(' | ')+' |','| '+cols.map(()=>'---').join(' | ')+' |',...data.map(row=>'| '+cols.map(col=>cell(row[col])).join(' | ')+' |')].join('\n');
const report = `# AILetterGen keyword implementation review

Local changes only. No commit, push, deployment, database write, billing change or public feature release was performed. Workbook recommendations were treated as reference material subordinate to the user's preservation requirements.

Read all 100 keyword rows and all 17 Page Plan rows. Processed page groups in P1, P2 and P3 order. Results: **${summary.Implemented} Implemented, ${summary['Already Present']} Already Present, ${summary['Requires Review']} Requires Review**. All 100 rows are accounted for. Natural variants are identified explicitly; these counts describe useful intent coverage and do not claim every raw query was inserted verbatim.

## Preservation and architecture

- Captured local and production rendered HTML before changes in before.json and live-before.json. after.json records final local output; production has not been changed.
- All 17 local target URLs return 200, have one H1 and retain their original title, description, keyword metadata (including absence), canonical, hreflang, robots and JSON-LD. All original rendered content and internal links are preserved. One existing body H1 on the short-cover-letter article renders as H2; its text and anchor remain unchanged.
- No existing metadata, headings or translation entries were replaced. Workbook suggestions to replace H1s/titles were declined in favor of supporting H2/body copy. No routes, sitemap, robots.txt, llms.txt or indexing directives were changed. No image alt text was changed because the new terms belong in explanatory prose.
- New server-only copy is selected by exact locale/path in services/keywordExpansion.ts and rendered through components/marketing/SupportingCopy.tsx using existing page/card/typography styles. Landing and marketing routes retain their existing structure. Blog additions follow the existing article body and precede the author byline; database content remains unchanged. Cyrillic routes use the repository's decoded post.slug.
- Existing metadata owners inspected: app/[locale]/page.tsx, services/newLandingTranslations.ts, lib/page-metadata.ts, lib/marketing-page-metadata.ts, services/seo.ts and lib/blog/adapters/seo.ts. Content owners: app/new-landing-page/page.tsx, components/marketing/LocalizedInfoPage.tsx, services/resourceCopy.ts, the selected localized landing helpers and the database-backed article renderer.
- Generator language is restricted to job cover letters on product pages. Russian general/business terms remain in educational articles with the existing product-scope limits. No free, unlimited, trial or paid-access entitlement claim was added. No keyword list or hidden SEO text was added. Text remains visible without a client-side insertion step.
- Page-specific examples and guidance follow [Google's people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). No ranking or indexing outcome is promised.

## Verification and limits

- Production build: PASS, Next.js 16.4.6 webpack build, TypeScript and static generation completed. Standalone TypeScript: PASS.
- Rendered preservation audit: PASS for all 17 targets; see verification.json. Server-rendered output was parsed after the full response, including streamed article segments. All exact or normalized phrases marked complete are checked against that output, never only against source strings. This verifies rendered HTML, not Google indexing.
- Browser spot checks confirmed supporting content on Russian guides, the Russian how-to article and the English short-cover-letter article. The guides and English article also passed DOM checks for a single H1 and no horizontal overflow at the default viewport. A full mobile visual review was not performed.
- Regression run: 43/44 passed across cover-letter, review, direct-generation, workflow, feature-access, analytics, session and security-header tests. tests/workflow.test.mjs has an unchanged test expecting URL-only opportunity input; the unchanged validator rejects URL-only input. Relevant implementation/test files have no source changes from this task. The suite also emitted sandbox access-denied messages during its existing subprocess probes.
- Existing SEO test entry point cannot load the @/lib alias from app/sitemap.ts under plain Node. Locale-delivery cannot resolve server-only imported by the existing landingResearch.ts. These are test-loader failures, not passing checks. No unrelated harness repair was made. No lint script/config is provided by this repository. git diff --check: PASS.
- Review rows 87–90 and 97–98 require verified free-access conditions before adding free-query copy. No authenticated account entitlement or competitor pricing audit was performed. Their exact reasons and alternatives appear below.
- Existing article pricing/date/standards claims were preserved as requested; this task does not certify their accuracy. Blog support copy is source-managed rather than CMS-managed and will require editorial coordination if those articles are rewritten later. Reading-time and article JSON-LD remain as before to honor structured-data preservation.

## Changed source files

- services/keywordExpansion.ts — localized page-specific additions.
- components/marketing/SupportingCopy.tsx — shared server renderer.
- app/new-landing-page/page.tsx — includes selected landing additions.
- components/marketing/LocalizedInfoPage.tsx — includes selected guide, features and comparison additions.
- app/[locale]/blog/[slug]/page.tsx — includes selected published-article additions.
- lib/blog/core/renderer.tsx — optional H2 floor for targeted article bodies; default behavior unchanged.
- scripts/audit-keyword-pages.mjs and scripts/report-keyword-implementation.mjs — reproducible evidence capture and report validation.
- docs/seo-keywords/ — workbook reference, before/after evidence, CSV, verification results and this report.

## Page verification

${table(['Target page URL','Language','HTTP','H1 count','Metadata preserved','Original content preserved'],checks.map(check=>({'Target page URL':check.url,Language:reference['Page Plan'].find(row=>row['Target Page URL']===check.url).Language,HTTP:check.status,'H1 count':check.h1,'Metadata preserved':'Yes','Original content preserved':'Yes'})))}

## All 100 keyword rows

The CSV includes a separate rendered-wording and matching-note column. “Already Present” may mean an existing natural word-order equivalent; the raw query is retained in the keyword column for traceability. Modified file is row-specific; shared integration files are listed above.

${table(columns,rows)}
`;
const followup = fs.existsSync('docs/seo-keywords/database-update-report.md')
  ? '> **Database follow-up:** Blog additions have since been persisted in seven database records and their updated_at timestamps advanced. See [the current database update report](database-update-report.md). The source-only audit below is the historical initial implementation.\n\n'
  : '';
fs.writeFileSync('docs/seo-keywords/implementation-report.md',followup+report);
console.log(JSON.stringify({summary,protectedPages:checks.length,naturalVariantRows:rows.filter(row=>natural[row.ID]).length},null,2));
