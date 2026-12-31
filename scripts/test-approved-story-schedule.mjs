import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {promotionIsDue, selectPromotedStories} from '../src/data/storyPromotion.mjs';
const plan=JSON.parse(await readFile(new URL('../src/data/storyPromotions.json',import.meta.url)));
const stories=plan.entries.map(({slug})=>({slug}));
// Explicit slots are open to future dates. Keep the frozen legacy batches below.
for (const e of plan.entries.filter(entry=>entry.slot !== undefined)) {
  assert.deepEqual(e.languages,['da','en','de']);
  assert.match(e.publishAt,/T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/);
  const exact = new Date(e.publishAt);
  assert(!promotionIsDue(e,plan,new Date(+exact-1)));
  assert.equal(promotionIsDue(e,plan,exact),plan.enabled && e.approved);
  assert(!promotionIsDue({...e,approved:false},plan,exact));
}
const scheduled=plan.entries.filter(e=>e.date>='2026-11-06' && !e.publishAt);
assert.equal(scheduled.length,14);
for(const entry of scheduled){const before=new Date(Date.parse(entry.date)-86400000).toISOString().slice(0,10);assert(!selectPromotedStories(stories,plan,before).some(s=>s.slug===entry.slug));assert(selectPromotedStories(stories,plan,entry.date).some(s=>s.slug===entry.slug));}
for (const [id,date] of Object.entries({"hist-000220":"2026-11-19","hist-000254":"2026-11-15","hist-000272":"2026-11-18","hist-000469":"2026-11-17"})) assert(plan.entries.some(e=>e.id===id && e.date===date && e.approved));
assert(plan.entries.some(e=>e.id==="hist-000204"&&e.date==="2026-11-11"&&e.approved));
assert(plan.entries.some(e=>e.id==="hist-000127"&&e.date==="2026-11-16"&&e.approved));
const currentIds=["hist-000099","hist-000123","hist-000261","hist-000310","hist-000411","hist-000423","hist-000443","hist-000450","hist-000464","hist-000474","hist-000476","hist-000483","hist-000489","hist-000493","hist-000495","hist-000496","hist-000518","hist-000541","hist-000693","hist-002653"];
assert.deepEqual(plan.entries.filter(e=>e.date==='2027-01-05').map(e=>e.id).sort(),['hist-000450','hist-000693']);
assert.deepEqual(plan.entries.filter(e=>e.date==='2026-12-30').map(e=>e.id).sort(),['hist-000123','hist-000541']);
assert.equal(plan.entries.find(e=>e.id==='hist-000123').publishAt,'2026-12-30T17:43:00+01:00');
for(const id of currentIds){const e=plan.entries.find(e=>e.id===id);assert.deepEqual(e.languages,['da','en','de']);const time=Date.parse(e.publishAt);for(const offset of [-1,0])assert.equal(selectPromotedStories(stories,plan,undefined,new Date(time+offset)).some(s=>s.slug===e.slug),offset===0);}
assert(!plan.entries.some(e=>e.slug==='alfonsina-strada-giro-1924'),'Existing canonical article must remain visible before its revision');
for(const prefix of ['historier','en/stories']){const page=await readFile(new URL(`../src/pages/${prefix}/alfonsina-strada-giro-1924.astro`,import.meta.url),'utf8');assert(page.includes("copenhagenDate() >= '2026-11-05'"));assert(page.includes('<Previous/>'));}
console.log('Approved story schedule: fourteen date boundaries, unapproved exclusion and canonical scheduled revision passed.');

// Preserve the previous batch. Balsamo's separately approved date,
// timestamp and three-language boundary are checked in test-scheduled-story-languages.
const timed = plan.entries.filter(entry => !entry.slot && !currentIds.includes(entry.id) && entry.publishAt && entry.id !== 'hist-001139');
assert.deepEqual(timed.map(({id,publishAt})=>[id,publishAt]), [
  ['hist-000273','2026-11-22T09:00:00+01:00'],
  ['hist-000134','2026-11-23T09:00:00+01:00'],
  ['hist-000222','2026-11-24T09:00:00+01:00'],
  ['hist-000278','2026-11-25T09:00:00+01:00'],
  ['hist-000480','2026-11-26T09:00:00+01:00'],
  ['hist-000274','2026-11-27T09:00:00+01:00'],
  ['hist-000228','2026-11-28T09:00:00+01:00'],
  ['hist-000280','2026-11-29T09:00:00+01:00'],
  ['hist-000128','2026-11-30T09:00:00+01:00'],
  ['hist-000482','2026-12-01T09:00:00+01:00'],
  ['hist-000275','2026-12-02T09:00:00+01:00'],
  ['hist-000281','2026-12-04T09:00:00+01:00'],
  ['hist-000485','2026-12-05T09:00:00+01:00'],
  ['hist-000276','2026-12-06T09:00:00+01:00'],
  ['hist-000408','2026-12-07T09:00:00+01:00'],
  ['hist-000262','2026-12-08T09:00:00+01:00'],
  ['hist-000436','2026-12-09T09:00:00+01:00'],
  ['hist-000486','2026-12-10T09:00:00+01:00'],
  ['hist-000282','2026-12-11T09:00:00+01:00'],
  ['hist-000277','2026-12-12T09:00:00+01:00'],
  ['hist-000500','2026-12-13T09:00:00+01:00'],
  ['hist-000409','2026-12-14T09:00:00+01:00'],
  ['hist-000487','2026-12-15T09:00:00+01:00'],
  ['hist-000419','2026-12-16T09:00:00+01:00'],
  ['hist-000448','2026-12-17T09:00:00+01:00'],
  ['hist-000531','2026-12-18T09:00:00+01:00'],
  ['hist-000488','2026-12-19T09:00:00+01:00'],
  ['hist-000540','2026-12-22T09:00:00+01:00'],
]);
for (const entry of timed) {
  const exact = new Date(entry.publishAt);
  const before = new Date(Number(exact)-1);
  assert(!promotionIsDue(entry, plan, before));
  assert(promotionIsDue(entry, plan, exact));
  assert(!selectPromotedStories(stories, plan, entry.date, before).some(s=>s.slug===entry.slug));
  assert(selectPromotedStories(stories, plan, entry.date, exact).some(s=>s.slug===entry.slug));
  assert(!promotionIsDue(entry, {...plan,enabled:false}, exact));
}
console.log('Publication time checked for the twenty-eight approved stories.');

const willard = plan.entries.find(entry => entry.id === 'hist-000540');
assert.deepEqual(willard,{id:'hist-000540',slug:'frances-willard-gladys',date:'2026-12-22',approved:true,publishAt:'2026-12-22T09:00:00+01:00',languages:['da','en','de']});
const release = new Date(willard.publishAt);
assert.equal(release.toISOString(),'2026-12-22T08:00:00.000Z');
for (const instant of ['2026-11-28T12:00:00+01:00','2026-12-21T23:59:59+01:00','2026-12-22T08:59:59.999+01:00']) {
  assert(!promotionIsDue(willard,plan,new Date(instant)));
  assert(!selectPromotedStories(stories,plan,instant.slice(0,10),new Date(instant)).some(s=>s.slug===willard.slug));
}
assert(promotionIsDue(willard,plan,release));
assert(selectPromotedStories(stories,plan,willard.date,release).some(s=>s.slug===willard.slug));
assert(!promotionIsDue({...willard,approved:false},plan,new Date('2050-01-01')));
console.log('Willard DA/EN/DE and its German period are approved only from 22 December 2026, 09:00 Europe/Copenhagen.');

const january = new Date('2027-01-05T09:00:00+01:00');
const januarySlugs = ['louis-westrus-friesland-1970','saesonstart-down-under-2027'];
const januaryOrder = at => selectPromotedStories([...stories].reverse(),plan,undefined,at).map(s=>s.slug);
assert(!januaryOrder(new Date(+january-1)).some(slug=>januarySlugs.includes(slug)));
assert.deepEqual(januaryOrder(january).slice(0,2),januarySlugs);
console.log('5 January: both stories appear together, with the neutral story first.');

// January 2027. Simulate approval in memory, independently of the stored switches.
const weekIds = ['hist-000519','hist-000382','hist-000424','hist-000454','hist-000520','hist-000694','hist-000383'];
const week = weekIds.map(id=>plan.entries.find(e=>e.id===id));
for (const [i,e] of week.entries()) {
  const day = '2027-01-' + String([6,7,8,9,10,10,11][i]).padStart(2,'0');
  assert.equal(e.date,day);
  assert.equal(e.slot,i===5?'extra':'neutral');
  assert.equal(e.publishAt,day+'T09:00:00+01:00');
  assert.deepEqual(e.languages,['da','en','de']);
  const t = Date.parse(day+'T08:00:00Z');
  assert(!promotionIsDue({...e,approved:true},plan,new Date(t-1)));
  assert(promotionIsDue({...e,approved:true},plan,new Date(t)));
  assert(!promotionIsDue({...e,approved:false},plan,new Date(t+86400000)));
}
for (const mask of [0,1,2,3]) {
  const pair=week.slice(4,6);
  const allow=e=>Boolean(mask & (1<<pair.indexOf(e)));
  const copy={...plan,entries:plan.entries.map(e=>pair.includes(e)?{...e,approved:allow(e)}:e)};
  const order=selectPromotedStories([...stories].reverse(),copy,undefined,new Date('2027-01-10T08:00:00Z'));
  assert.deepEqual(order.filter(s=>pair.some(e=>e.slug===s.slug)).map(s=>s.slug),pair.filter(allow).map(e=>e.slug));
}
console.log('6–11 January: seven time boundaries and all four approval combinations passed.');
