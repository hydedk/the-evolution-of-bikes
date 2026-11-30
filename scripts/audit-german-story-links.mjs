import { readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { parse, walkSync } from 'ultrahtml';

const report = resolve(process.argv[2]);
const origin = process.argv[3] || 'http://127.0.0.1:4328';
const sourceOnly = process.argv.includes('--source');
const internalOnly = process.argv.includes('--internal');
const stories = JSON.parse(await readFile(new URL('../src/data/germanStoryPageTranslations.json', import.meta.url), 'utf8'));
const links = new Map();
const pages = [];
const wrongLanguage = [];
async function parallel(items, concurrency, run) {
  let index = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (index < items.length) await run(items[index++]);
  }));
}
await parallel(Object.keys(stories), 3, async slug => {
  const path = `${sourceOnly ? '/historier/' : '/de/geschichten/'}${slug}/`;
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(30000) });
  const html = await response.text();
  pages.push({ slug, path, status: response.status });
  if (!response.ok) return;
  const document = parse(html);
  walkSync(document, node => {
    if (node.name !== 'a' || !node.attributes.href || /^(?:mailto:|tel:|javascript:)/i.test(node.attributes.href)) return;
    // Internal research notes are not reader content in the translated pages.
    for (let parent = node.parent; parent; parent = parent.parent) {
      if (/(?:^|\s)(?:period-sources|sources)(?:\s|$)/.test(parent.attributes?.class ?? '')) return;
    }
    const url = new URL(node.attributes.href.replaceAll('&amp;', '&'), origin + path);
    if (url.origin === 'https://teob.dk') url.host = new URL(origin).host, url.protocol = 'http:';
    if (!['http:', 'https:'].includes(url.protocol)) return;
    const inMain = (() => { for (let parent = node.parent; parent; parent = parent.parent) if (parent.name === 'main') return true; return false; })();
    const storySlug = url.pathname.match(/^\/historier\/([^/]+)\/?$/)?.[1];
    if (!sourceOnly && inMain && url.origin === origin && storySlug && stories[storySlug]) wrongLanguage.push({ page: path, href: node.attributes.href });
    if (internalOnly && url.origin !== origin) return;
    const value = url.href;
    if (!links.has(value)) links.set(value, { url: value, pages: [] });
    links.get(value).pages.push(path);
    // Check the destination used by the German local article as well.
    if (sourceOnly && url.origin === origin && /^\/(?:perioder|cykler)\//.test(url.pathname)) {
      const translated = new URL(value);
      translated.pathname = translated.pathname.replace('/perioder/', '/de/epochen/').replace('/cykler/', '/de/fahrraeder/');
      if (!links.has(translated.href)) links.set(translated.href, { url: translated.href, pages: [path] });
    }
  });
});
const results = [];
await parallel([...links.values()], 8, async item => {
  const url = new URL(item.url);
  const local = url.origin === origin;
  const result = { ...item, local };
  try {
    let response = await fetch(item.url, { method: local ? 'GET' : 'HEAD', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'TEOB-LinkCheck/1.0' } });
    if (!local && !response.ok) response = await fetch(item.url, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'TEOB-LinkCheck/1.0' } });
    result.status = response.status;
    result.finalUrl = response.url;
    if (local && url.hash && response.ok) {
      const text = await response.text();
      const fragment = decodeURIComponent(url.hash.slice(1));
      result.fragmentExists = text.includes(`id="${fragment}"`) || text.includes(`id='${fragment}'`);
    } else await response.body?.cancel();
  } catch (error) { result.error = String(error.cause?.code || error.message); }
  results.push(result);
});
const failed = results.filter(r => r.status !== 200 || r.fragmentExists === false);
const output = { mode: sourceOnly ? 'Danish sources and translated cycle/period destinations' : 'All German local stories', internalOnly, origin, pages, linkCount: results.length, localCount: results.filter(r => r.local).length, externalCount: results.filter(r => !r.local).length, wrongLanguage, failed, results };
await writeFile(join(report, sourceOnly ? 'LINKKONTROL-KILDER.json' : 'LINKKONTROL.json'), JSON.stringify(output, null, 2));
console.log(JSON.stringify({ pages: pages.length, linkCount: results.length, localFailures: failed.filter(r => r.local).length, externalFailures: failed.filter(r => !r.local).length, wrongLanguage: wrongLanguage.length }));
if (!sourceOnly && (pages.some(p => p.status !== 200) || failed.some(r => r.local) || wrongLanguage.length)) process.exitCode = 1;
