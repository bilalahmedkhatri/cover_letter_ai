import test from 'node:test';
import assert from 'node:assert/strict';
import { registerServerModules, publishedPosts } from './test-server-modules.mjs';
const hooks=registerServerModules();
const {default:sitemap}=await import('../app/sitemap.ts');
const {resolveRoute,localizedPath,localeCodes,publicPages,siteOrigin,dashboardPages}=await import('../services/routing.ts');
hooks.deregister();

test('legacy URLs always resolve to English and are idempotent', () => {
  for (const page of publicPages) {
    const route = resolveRoute(page);
    assert.equal(route.locale, 'en');
    assert.equal(route.path, page === '/' ? '/en' : '/en' + page);
    assert.deepEqual(resolveRoute(route.path), route);
  }
});

test('all supported language routes preserve their language and page', () => {
  for (const locale of localeCodes) {
    for (const page of publicPages) {
      const path = localizedPath(locale, page);
      assert.deepEqual(resolveRoute(path), { locale, page, path });
      assert.deepEqual(resolveRoute(path + '/'), { locale, page, path });
    }
  }
});

test('unknown URLs and missing assets never become valid localized pages', () => {
  for (const path of ['/missing', '/de', '/en/missing', '/ru/missing', '/og-image.png', '/assets/missing.js']) {
    const route = resolveRoute(path);
    assert.equal(route.page, '/404');
    assert.equal(route.path, path);
  }
});
test('all dashboard routes including research preserve locale and stay out of the sitemap',async()=>{
 const urls=new Set((await sitemap()).map(entry=>entry.url));
 for(const locale of localeCodes)for(const page of dashboardPages){
  const path=localizedPath(locale,page);assert.equal(resolveRoute(path).page,page);assert.ok(!urls.has(siteOrigin+path));
 }
});

test('blog route shape preserves locale; publication membership is enforced server-side', () => {
  for (const locale of localeCodes) {
    for (const post of publishedPosts) {
      const page = `/blog/${post.slug}`;
      const path = localizedPath(locale, page);
      assert.deepEqual(resolveRoute(path), { locale, page, path });
    }
    const missing = `/${locale}/blog/unpublished-article`;
    assert.equal(resolveRoute(missing).page, '/blog/unpublished-article');
    assert.equal(resolveRoute(missing).path, missing);
  }
});

test('the sitemap contains exactly the canonical public language URLs and published blog records', async () => {
  const entries=await sitemap();
  const urls=entries.map(entry=>entry.url);
  const expected = [...localeCodes.flatMap(locale=>publicPages.filter(page=>locale==='en'||(!['/terms','/guest-post'].includes(page)&&(!['/pricing','/features'].includes(page)||locale==='ru'))).map(page=>siteOrigin+localizedPath(locale,page))),...publishedPosts.map(post=>siteOrigin+localizedPath(post.locale,`/blog/${encodeURIComponent(post.slug)}`))];
  assert.equal(new Set(urls).size, urls.length);
  assert.deepEqual(urls.slice().sort(), expected.sort());
  for (const url of urls) {
    assert.equal(resolveRoute(new URL(url).pathname).path, new URL(url).pathname);
  }
  assert.deepEqual(entries.filter(entry=>entry.lastModified).map(entry=>entry.lastModified),publishedPosts.map(post=>post.updatedAt),'Only published records provide verified modification dates');
});

test('each workflow has a separate private result page, while unknown results stay missing',()=>{
 for(const locale of localeCodes)for(const kind of ['cover-letter','university','email','research'])assert.equal(resolveRoute(`/${locale}/dashboard/${kind}/result`).page,`/dashboard/${kind}/result`);
 assert.equal(resolveRoute('/en/dashboard/invalid/result').page,'/404');
 for(const locale of localeCodes)assert.equal(resolveRoute(`/${locale}/dashboard/cover-letter`).page,'/404');
});
