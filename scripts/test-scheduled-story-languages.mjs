import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {promotionLanguages, validatePromotionPlan, promotionIsDue} from '../src/data/storyPromotion.mjs';
const plan=JSON.parse(await readFile(new URL('../src/data/storyPromotions.json',import.meta.url)));
assert.equal(plan.entries.filter(e=>!e.slot && e.languages).length,40);
for(const entry of plan.entries.filter(e=>e.slot)) assert.deepEqual(entry.languages,['da','en','de']);
const inlineIds=["hist-000099","hist-000123","hist-000261","hist-000310","hist-000411","hist-000423","hist-000443","hist-000450","hist-000464","hist-000474","hist-000476","hist-000483","hist-000489","hist-000493","hist-000495","hist-000496","hist-000518","hist-000541","hist-000693","hist-002653"];
const entries=plan.entries.filter(e=>!e.slot && !inlineIds.includes(e.id) && e.languages && !['hist-000540','hist-001139'].includes(e.id));assert.equal(entries.length,22);
const translations=JSON.parse(await readFile(new URL('../src/data/germanStoryPageTranslations.json',import.meta.url)));
for(const entry of entries){assert.deepEqual(promotionLanguages(entry),['da','en','de']);assert(translations[entry.slug]?.texts.length,`Missing reviewed German copy: ${entry.slug}`);const exact=new Date(entry.publishAt);assert(!promotionIsDue(entry,plan,new Date(+exact-1)));assert(promotionIsDue(entry,plan,exact));assert(!promotionIsDue({...entry,approved:false},plan,exact));}
assert.deepEqual(promotionLanguages({}),['da','en','de']);
for(const languages of [[],['fr'],['da','da']])assert.throws(()=>validatePromotionPlan([{slug:'test'}],{enabled:true,entries:[{id:'hist-999999',slug:'test',date:'2026-12-01',approved:true,languages}]}));
const source=await readFile(new URL('../src/data/approvedStories20261128.ts',import.meta.url),'utf8');assert(!/"de"\s*:|captionDe|altDe/.test(source));const december=await readFile(new URL('../src/data/approvedStories20261206.ts',import.meta.url),'utf8');assert(!/"de"\s*:|captionDe|altDe/.test(december));console.log('Twenty-two DA/EN/DE schedules use reviewed German translations; approval and timestamp boundaries passed.');

const nextWeek=await readFile(new URL('../src/data/approvedStories20261213.ts',import.meta.url),'utf8');assert(!/"de"\s*:|captionDe|altDe/.test(nextWeek));

const willard=plan.entries.find(e=>e.id==='hist-000540');
assert.equal(willard.approved,true);assert.deepEqual(promotionLanguages(willard),['da','en','de']);
const sourceWillard=await readFile(new URL('../src/data/approvedStoriesWillard20261128.ts',import.meta.url),'utf8');
for(const lang of ['da','en','de'])assert(new RegExp('"'+lang+'"\\s*:').test(sourceWillard));
assert(!promotionIsDue(willard,plan,new Date('2026-12-22T08:59:59.999+01:00')));
assert(promotionIsDue(willard,plan,new Date('2026-12-22T09:00:00+01:00')));
console.log('Willard keeps its original three-language package and release time; the other scheduled translations now share DA/EN release times.');

const balsamo=plan.entries.find(e=>e.id==='hist-001139');
assert.equal(balsamo.slug,'balsamo-vos-vm-leuven-2021');
assert.equal(balsamo.date,'2026-12-03');
assert.deepEqual(promotionLanguages(balsamo),['da','en','de']);
const balsamoCopy=await readFile(new URL('../src/data/approvedStoriesBalsamo20261201.ts',import.meta.url),'utf8');
for(const lang of ['da','en','de'])assert(new RegExp('"'+lang+'"\\s*:').test(balsamoCopy));
const balsamoExact=new Date(balsamo.publishAt);
assert(!promotionIsDue({...balsamo,approved:true},plan,new Date(+balsamoExact-1)));
assert(promotionIsDue({...balsamo,approved:true},plan,balsamoExact));
assert(!promotionIsDue({...balsamo,approved:false},plan,new Date('2030-01-01T12:00:00Z')));
console.log('Balsamo uses complete DA/EN/DE copy; date, time and explicit approval are all required.');
