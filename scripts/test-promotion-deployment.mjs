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
// Supabase remains the daily scheduler. The only extra start is 09:00 CET, 6–17 January 2027.
assert.deepEqual(workflow.match(/^  schedule:.*$/gm), ['  schedule:']);
assert.deepEqual(workflow.match(/^\s*-\s*cron:.*$/gm)?.map(line=>line.trim()), ["- cron: '0 8 6-17 1 *'"]);
assert.match(workflow,/if \[ "\$PROMOTION_EVENT" = schedule \] && \[ "\$\(date -u \+%Y\)" != 2027 \]; then\s+echo "required=false" >> "\$GITHUB_OUTPUT"\s+exit 0\s+fi\s+node scripts\/promotion-deployment\.mjs check/);
assert(workflow.includes("github.event_name != 'schedule' &&"));
assert(workflow.includes("PROMOTION_EVENT: $"+"{{ github.event_name }}"));
assert.match(workflow, /workflow_dispatch:\s+inputs:\s+automatic:/);
assert.match(workflow, /automatic:[\s\S]*?type: boolean[\s\S]*?default: false/);
assert(workflow.includes("github.event_name != 'workflow_dispatch' || !inputs.automatic"), 'Automatic dispatch retains the recovery gate; manual dispatch and push still build');
assert(workflow.includes("needs.promotion-check.outputs.required == 'true'"));
const migration = await readFile(new URL('../supabase/migrations/202612010001_publication_scheduler.sql', import.meta.url), 'utf8');
assert(migration.includes("'*/5 * * * *'"));
assert(migration.includes("'Europe/Copenhagen'"));
assert(migration.includes("'ref', 'main', 'inputs', jsonb_build_object('automatic', true)"));
assert(migration.includes("active := false"), 'Provisioning does not enable an unconfigured scheduler');
const sqlTests = await readFile(new URL('../supabase/tests/publication_scheduler.sql', import.meta.url), 'utf8');
assert(sqlTests.includes('attempts <> 61') && sqlTests.includes('days_checked <> 14'), 'Deployment tests cover the original daily slots on every weekday in winter and summer');
assert(workflow.includes('run: node scripts/promotion-deployment.mjs verify'));
assert(workflow.includes('/src/data/storyPromotions.json'));
await withTemporaryDirectory('teob-deployment-', async temporary => {
  const output = join(temporary, 'check-output');
  const script = new URL('./promotion-deployment.mjs', import.meta.url).href;
  const log = execFileSync(process.execPath, ['--input-type=module', '-e',
    `globalThis.fetch=async()=>{throw Error('offline')}; process.argv[1]=${JSON.stringify(fileURLToPath(script))}; process.argv[2]='check'; await import(${JSON.stringify(script)});`],
    { encoding: 'utf8', env: { ...process.env, PROMOTION_EVENT: 'workflow_dispatch', PROMOTION_SOURCE: 'supabase-cron', GITHUB_SHA: 'test-commit', GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: join(temporary, 'summary') } });
  const metadata = JSON.parse(log.split('\n')[0]);
  assert.equal(metadata.trigger, 'workflow_dispatch');
  assert.equal(metadata.source, 'supabase-cron');
  assert.equal(await readFile(output, 'utf8'), 'required=true\n');
});
console.log('Deployment checks passed: recovery triggers, marker and live DA/EN/DE content, timing, approval, DST and CLI failure recovery.');

const companion = {id:'hist-999998',slug:'companion',slot:'extra',date:stamp.date,approved:true,publishAt:'2026-12-01T10:00:00+01:00'};
const pair = {...plan, entries:[companion,...plan.entries]};
assert.equal(expectedPublication(pair,now).slug,'today');
const beforeExtra = new Date(+now-1);
const early = [];
assert((await inspectDeployment(stamp,pair,{now:beforeExtra,fetcher:fetcher({},early)})).current);
assert(!early.some(path=>path.includes('companion')));
assert(!(await inspectDeployment(stamp,pair,options())).current,'A missing companion link must trigger recovery');
const both = {};
for (const [language,archive] of Object.entries(paths)) {
  for (const path of [language==='da'?'/':'/'+language+'/',archive]) {
    both[path]={ok:true,text:async()=>'<html lang="'+language+'"><a href="'+archive+'today/">A</a><a href="'+archive+'companion/">B</a></html>'};
  }
}
const requests=[];
assert((await inspectDeployment(stamp,pair,{now,fetcher:fetcher(both,requests)})).current);
assert.equal(requests.length,13,'One marker, six shared lists and six articles');
for(const archive of Object.values(paths)){
  for(const name of ['today','companion']){
    const path=archive+name+'/';
    assert(requests.includes(path));
    assert(!(await inspectDeployment(stamp,pair,options({...both,[path]:{ok:false,status:404}}))).current,path);
  }
}
for(const path of Object.keys(both)){
  const withoutExtra={...both};delete withoutExtra[path];
  assert(!(await inspectDeployment(stamp,pair,options(withoutExtra))).current,path);
}
console.log('Double issue verified on three homepages, three archives and six article URLs.');
