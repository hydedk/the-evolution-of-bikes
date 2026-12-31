import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { copenhagenDate, latestPromotions, promotionLanguages } from '../src/data/storyPromotion.mjs';

const origin = 'https://teob.dk';
const routes = {
  da: { home: '/', archive: '/historier/', story: '/historier/' },
  en: { home: '/en/', archive: '/en/stories/', story: '/en/stories/' },
  de: { home: '/de/', archive: '/de/geschichten/', story: '/de/geschichten/' },
};

export function expectedPublication(plan, now = new Date()) {
  return latestPromotions(plan, now)[0];
}

export async function inspectDeployment(stamp, plan, { now = new Date(), fetcher = fetch } = {}) {
  async function get(path) {
    const url = new URL(path, origin);
    url.searchParams.set('publication-check', String(Number(now)));
    const response = await fetcher(url.href, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    return response;
  }
  try {
    const live = await (await get('/promotion-deployment.json')).json();
    if (live.date !== stamp.date || live.sha !== stamp.sha) return { current: false, reason: 'Deployment date or commit is stale' };
    const entries = latestPromotions(plan, now);
    if (!entries.length) return { current: true, reason: 'Current deployment; no approved publication is due' };
    const pages = new Map();
    const page = path => {
      if (!pages.has(path)) pages.set(path, get(path).then(response => response.text()));
      return pages.get(path);
    };
    await Promise.all(entries.map(async entry => {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(entry.slug)) throw new Error('Invalid publication slug');
      await Promise.all(promotionLanguages(entry).map(async language => {
        const route = routes[language];
        if (!route) throw new Error('Invalid publication language');
        const storyPath = `${route.story}${entry.slug}/`;
        const link = new RegExp(`<a\\b[^>]*\\bhref=["']${storyPath}["']`, 'i');
        await Promise.all([route.home, route.archive, storyPath].map(async path => {
          const html = await page(path);
          if (!new RegExp(`<html\\b[^>]*\\blang=["']${language}["']`, 'i').test(html)) throw new Error(`${path}: wrong page language`);
          if (path === storyPath) {
            if (!/<main\b/i.test(html) || !/<h1\b/i.test(html)) throw new Error(`${path}: missing article`);
          } else if (!link.test(html)) throw new Error(`${path}: missing link to ${entry.slug}`);
        }));
      }));
    }));
    return { current: true, reason: `Verified: ${entries.map(e => e.slug + ' (' + promotionLanguages(e).join('/') + ')').join(', ')}` };
  } catch (error) {
    // Missing content, invalid markers and network failures require recovery.
    return { current: false, reason: error.message };
  }
}

async function main() {
  const mode = process.argv[2];
  const now = new Date();
  const stamp = { date: copenhagenDate(now), sha: process.env.GITHUB_SHA };
  if (!stamp.sha) throw new Error('GITHUB_SHA is required');
  if (mode === 'write') {
    // Written only after the production build and all audits succeed.
    await writeFile(new URL('../dist/promotion-deployment.json', import.meta.url), JSON.stringify(stamp));
    return;
  }
  if (!['check', 'verify'].includes(mode)) throw new Error('Use check, write or verify');
  const plan = JSON.parse(await readFile(new URL('../src/data/storyPromotions.json', import.meta.url), 'utf8'));
  const trigger = process.env.PROMOTION_EVENT || 'local';
  const source = process.env.PROMOTION_SOURCE || trigger;
  const schedule = process.env.PROMOTION_SCHEDULE || 'none';
  console.log(JSON.stringify({ trigger, source, schedule, timezone: 'Europe/Copenhagen', startedAt: now.toISOString(), ...stamp }));
  let result;
  const attempts = mode === 'verify' ? 12 : 1;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt) await delay(10000);
    result = await inspectDeployment(stamp, plan);
    console.log(result.reason);
    if (result.current) break;
  }
  const required = !result.current;
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY,
      `## Daily promotion\n\nTrigger: ${trigger}\n\nSource: ${source}\n\nCron: ${schedule} (Europe/Copenhagen)\n\nCheck started: ${now.toISOString()}\n\nDanish date: ${stamp.date}\n\nBuild required: ${required}\n\n${result.reason}\n`);
  }
  if (mode === 'verify') {
    if (required) throw new Error(`Public publication could not be verified: ${result.reason}`);
  } else {
    if (!process.env.GITHUB_OUTPUT) throw new Error('GITHUB_OUTPUT is required');
    await appendFile(process.env.GITHUB_OUTPUT, `required=${required}\n`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
