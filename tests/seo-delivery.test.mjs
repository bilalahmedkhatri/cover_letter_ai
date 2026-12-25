import test from 'node:test';
import assert from 'node:assert/strict';
import { registerServerModules, publishedPosts } from './test-server-modules.mjs';
const hooks=registerServerModules();
const {GET}=await import('../app/llms.txt/route.ts');
const {default:sitemap}=await import('../app/sitemap.ts');
const {canonicalLocale,contentLocales,localeCodes}=await import('../services/routing.ts');
hooks.deregister();

test('untranslated page aliases consolidate to real content languages',()=>{
  for(const page of ['/features','/pricing']){
    assert.equal(canonicalLocale('es',page),'en');
    assert.equal(canonicalLocale('ru',page),'ru');
    assert.deepEqual(contentLocales(page),['en','ru']);
  }
  for(const page of ['/guides','/compare'])assert.deepEqual(contentLocales(page),localeCodes);
  for(const page of ['/terms','/guest-post','/blog/university-motivation-letter'])assert.equal(canonicalLocale('ru',page),'en');
  for(const locale of localeCodes)assert.equal(canonicalLocale(locale,'/privacy'),locale);
  assert.equal(canonicalLocale('ar','/'),'ar');
});

test('llms.txt contains canonical public documentation; dynamic blog articles remain in the sitemap',async()=>{
  const response=GET();assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/^text\/plain/);
  const text=await response.text();
  const links=[...text.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(match=>match[1]);
  const entries=await sitemap();
  assert.equal(entries.filter(entry=>entry.lastModified).length,publishedPosts.length);
  assert.deepEqual(links.sort(),entries.filter(entry=>!entry.lastModified).map(entry=>entry.url).sort());
  assert.equal(new Set(links).size,links.length);
  assert.ok(links.every(link=>!/(dashboard|api\/|login|account)/.test(link)));
  assert.match(text,/Currently public: Job cover letter/);
  assert.match(text,/in development and are not generally available/);
  assert.doesNotMatch(text,/API_KEY|COOKIE_SECRET|bilal\./);
});
