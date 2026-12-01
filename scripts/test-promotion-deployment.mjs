import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withTemporaryDirectory } from './test-temp-directory.mjs';
import { expectedPublication, inspectDeployment } from './promotion-deployment.mjs';

const now = new Date('2026-12-01T10:00:00+01:00');
const stamp = { date: '2026-12-01', sha: 'test-commit' };
const plan = { enabled: true, entries: [
  { id: 'hist-000128', slug: 'yesterday', date: '2026-11-30', approved: true, publishAt: '2026-11-30T09:00:00+01:00' },
  { id: 'hist-000482', slug: 'today', date: '2026-12-01', approved: true, publishAt: '2026-12-01T09:00:00+01:00', languages: ['da', 'en', 'de'] },
  { id: 'hist-000275', slug: 'tomorrow', date: '2026-12-02', approved: true, publishAt: '2026-12-02T09:00:00+01:00' },
  { id: 'hist-000260', slug: 'unapproved', date: '2026-12-03', approved: false },
] };
const paths = { da: '/historier/', en: '/en/stories/', de: '/de/geschichten/' };
function fetcher(overrides = {}, seen = []) {
  return async url => {
    const path = new URL(url).pathname;
    seen.push(path);
    if (path in overrides) {
      const value = overrides[path];
      if (value instanceof Error) throw value;
      return value;
    }
    if (path === '/promotion-deployment.json') return { ok: true, json: async () => stamp };
    const language = path.startsWith('/en/') ? 'en' : path.startsWith('/de/') ? 'de' : 'da';
    return { ok: true, text: async () => `<html lang="${language}"><main><h1>Article</h1><a href="${paths[language]}today/">Today</a></main></html>` };
  };
}
const options = overrides => ({ now, fetcher: fetcher(overrides) });
assert.equal((await inspectDeployment(stamp, plan, options())).current, true);
for (const live of [{ date: '2026-11-30', sha: stamp.sha }, { ...stamp, sha: 'older-commit' }, {}]) {
  assert.equal((await inspectDeployment(stamp, plan, options({ '/promotion-deployment.json': { ok: true, json: async () => live } }))).current, false);
}
for (const failure of [
  { ok: false, status: 404 }, new Error('network timeout'),
  { ok: true, json: async () => { throw Error('invalid JSON'); } },
]) assert.equal((await inspectDeployment(stamp, plan, options({ '/promotion-deployment.json': failure }))).current, false);
for (const path of ['/', '/en/', '/de/', '/historier/', '/en/stories/', '/de/geschichten/', '/historier/today/', '/en/stories/today/', '/de/geschichten/today/']) {
  assert.equal((await inspectDeployment(stamp, plan, options({ [path]: { ok: false, status: 404 } }))).current, false, path);
}
assert.equal((await inspectDeployment(stamp, plan, options({ '/': { ok: true, text: async () => '<html lang="da"><main><h1>Home</h1></main></html>' } }))).current, false);
assert.equal((await inspectDeployment(stamp, plan, options({ '/en/stories/': { ok: true, text: async () => '<html lang="da"><a href="/en/stories/today/">Today</a></html>' } }))).current, false);
assert.equal((await inspectDeployment(stamp, plan, options({ '/de/geschichten/today/': { ok: true, text: async () => '<html lang="de"><h1>No article</h1></html>' } }))).current, false);
assert.equal(expectedPublication(plan, new Date('2026-12-01T08:59:59+01:00')).slug, 'yesterday');
assert.equal(expectedPublication(plan, new Date('2026-12-01T09:00:00+01:00')).slug, 'today');
assert.equal(expectedPublication(plan, new Date('2026-12-03T10:00:00+01:00')).slug, 'tomorrow');
assert.equal(expectedPublication({ ...plan, enabled: false }, now), undefined);
const summerPlan = { enabled: true, entries: [{ slug: 'summer', date: '2027-07-01', approved: true, publishAt: '2027-07-01T09:00:00+02:00' }] };
assert.equal(expectedPublication(summerPlan, new Date('2027-07-01T06:59:59Z')), undefined);
assert.equal(expectedPublication(summerPlan, new Date('2027-07-01T07:00:00Z')).slug, 'summer');
const seen = [];
await inspectDeployment(stamp, plan, { now, fetcher: fetcher({}, seen) });
assert(!seen.some(path => /tomorrow|unapproved/.test(path)), 'Never probe unreleased articles');

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
const schedules = [...workflow.matchAll(/cron: '([^']+)'\r?\n\s+timezone: Europe\/Copenhagen/g)].map(match => match[1]);
assert.equal(schedules.length, 5);
const expand = field => field.split(',').flatMap(part => {
  if (!part.includes('-')) return [Number(part)];
  const [first, last] = part.split('-').map(Number);
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
});
const slots = schedules.flatMap(cron => {
  const [minute, hour, day, month, weekday] = cron.split(' ');
  assert.equal(day, '*');
  assert.equal(month, '*');
  assert.deepEqual(expand(weekday), [0, 1, 2, 3, 4, 5, 6], 'Every weekday remains scheduled');
  return expand(hour).flatMap(h => expand(minute).map(m => h * 60 + m));
}).sort((a, b) => a - b);
const expectedSlots = [9 * 60 + 15, 9 * 60 + 20, 9 * 60 + 25, 9 * 60 + 35, 9 * 60 + 50];
for (let hour = 10; hour <= 23; hour++) for (const minute of [5, 20, 35, 50]) expectedSlots.push(hour * 60 + minute);
assert.deepEqual(slots, expectedSlots, 'All 61 agreed daily attempts keep their Copenhagen wall-clock times');
assert.equal((workflow.match(/timezone: Europe\/Copenhagen/g) || []).length, 5);
assert(workflow.includes('run: node scripts/promotion-deployment.mjs verify'));
assert(workflow.includes('/src/data/storyPromotions.json'));
await withTemporaryDirectory('teob-deployment-', async temporary => {
  const output = join(temporary, 'check-output');
  const script = new URL('./promotion-deployment.mjs', import.meta.url).href;
  execFileSync(process.execPath, ['--input-type=module', '-e',
    `globalThis.fetch=async()=>{throw Error('offline')}; process.argv[1]=${JSON.stringify(fileURLToPath(script))}; process.argv[2]='check'; await import(${JSON.stringify(script)});`],
    { env: { ...process.env, GITHUB_SHA: 'test-commit', GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: join(temporary, 'summary') } });
  assert.equal(await readFile(output, 'utf8'), 'required=true\n');
});
console.log('Deployment checks passed: recovery triggers, marker and live DA/EN/DE content, timing, approval, DST and CLI failure recovery.');
