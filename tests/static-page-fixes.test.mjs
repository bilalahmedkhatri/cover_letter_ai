import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerServerModules } from './test-server-modules.mjs';
const hooks = registerServerModules();
const {newLandingTranslations} = await import('../services/newLandingTranslations.ts');
const {GET} = await import('../app/llms.txt/route.ts');
const {localeCodes, localizedPath} = await import('../services/routing.ts');
hooks.deregister();

const source = file => readFileSync(new URL('../'+file, import.meta.url), 'utf8');
const question = 'Can I generate a cover letter for free?';
const answer = 'Yes. A free AILetterGen account includes up to five standard cover letter generations per week. The limit resets every Monday at 00:00 UTC.';
const link = 'Check current plans and limits.';
test('one homepage free allowance FAQ is added after edit/export and stays localized', () => {
  const landing = source('app/new-landing-page/page.tsx');
  assert.equal(landing.split(question).length - 1, 1);
  assert.ok(landing.indexOf(question) > landing.indexOf('Can I edit and export my cover letter?'));
  assert.ok(landing.includes(answer));
  assert.match(landing,/<Link className="nl-faq-pricing-link" href=\{localizedPath\(locale, "\/pricing"\)\}/);
  for(const locale of localeCodes.filter(l=>l!=='en')){
    const copy = newLandingTranslations[locale];
    for(const key of [question,answer,link]) assert.ok(copy[key] && copy[key]!==key,locale+': '+key);
    assert.match(copy[answer],/00:00 UTC/);
    assert.equal(localizedPath(locale,'/pricing'),'/'+locale+'/pricing');
  }
  assert.match(newLandingTranslations.es[question],/inteligencia artificial gratis/);
  assert.match(newLandingTranslations.es[answer],/IA para redactar cartas gratis/);
  assert.equal(newLandingTranslations.es[link], "Consulta los planes y límites vigentes.");
  assert.doesNotMatch(landing, /locale === 'es' \? \[\["¿Puedo redactar/);
});
test('shared header no longer renders the unverified Christmas discount and keeps snow', () => {
  const header=source('components/Header.tsx');
  assert.doesNotMatch(header,/header-offer|shell\.christmasOffer|<Gift/);
  assert.match(header,/<HeaderSnowOverlay\s*\/>/);
  assert.match(header,/localizedPath\(locale, "\/pricing"\)/);
});
test('llms text describes the public workflow and free allowance without inventing paid availability',async()=>{
  const text=await GET().text();
  assert.match(text,/Currently public: Job cover letter/);
  assert.match(text,/five standard cover letter generations per week, resetting every Monday at 00:00 UTC/);
  assert.match(text,/in development and are not generally available/);
  assert.match(text,/check your account for paid-plan availability/);
});
