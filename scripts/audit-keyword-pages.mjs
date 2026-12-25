import fs from 'node:fs';
import * as cheerio from 'cheerio';

const phase = process.argv[2] || 'before';
const origin = process.argv[3] || 'http://localhost:3000';
const reference = JSON.parse(fs.readFileSync('docs/seo-keywords/workbook-reference.json', 'utf8'));
const pages = [...new Set(reference['Page Plan'].map(row => row['Target Page URL']))];
const snapshots = [];
for (const url of pages) {
  try {
    const response = await fetch(origin + new URL(url).pathname, {signal: AbortSignal.timeout(90000), headers:{'user-agent':'SEO-local-verification'}});
    const html = await response.text();
    const $ = cheerio.load(html);
    // Suspense can stream the article outside the temporary loading <main>.
    if ($('[data-page-article]').length && new URL(url).pathname.includes('/blog/')) {
      $('main').remove();
      $('[data-page-article]').wrap('<main></main>');
    }
    const headings = $('main h1,main h2,main h3').map((_, node) => ({tag:node.tagName, text:$(node).text().replace(/\s+/g,' ').trim()})).get();
    const metadata = {title:$('title').text(),description:$('meta[name="description"]').attr('content'),keywords:$('meta[name="keywords"]').attr('content'),canonical:$('link[rel="canonical"]').attr('href'),robots:$('meta[name="robots"]').map((_,el)=>$(el).attr('content')).get(),hreflang:$('link[hreflang]').map((_,el)=>({lang:$(el).attr('hreflang'),href:$(el).attr('href')})).get()};
    const links = $('main a[href]').map((_,el)=>({text:$(el).text(),href:$(el).attr('href')})).get();
    const schema = $('script[type="application/ld+json"]').map((_,el)=>$(el).text()).get();
    $('script,style,svg').remove();
    const text = $('main').text().replace(/\s+/g,' ').trim();
    const original = $('main').clone();
    original.find('[data-supporting-copy]').remove();
    const originalText = original.text().replace(/\s+/g,' ').trim();
    const placements = $('main h1, main h2, main h3, main p, main li').map((_,el)=>({tag:el.tagName,text:$(el).text().replace(/\s+/g,' ').trim()})).get();
    snapshots.push({url,status:response.status,metadata,headings,links,schema,text,originalText,placements,paragraphs:$('main p, main li, main blockquote').map((_,el)=>$(el).text().replace(/\s+/g,' ').trim()).get()});
    console.log(response.status,headings.filter(h=>h.tag==='h1').length,url);
  } catch(error) { snapshots.push({url,error:error.message});console.log('ERROR',url,error.message); }
}
fs.writeFileSync(`docs/seo-keywords/${phase}.json`,JSON.stringify({origin,capturedAt:new Date().toISOString(),pages:snapshots},null,2));
