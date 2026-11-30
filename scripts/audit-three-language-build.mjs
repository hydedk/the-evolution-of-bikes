import { readdir, readFile, writeFile, access } from 'node:fs/promises';
import { join, resolve, relative, sep } from 'node:path';
import { parse, walkSync } from 'ultrahtml';
import { translationGroup } from '../src/data/translationRoutes.mjs';
import { releasedGermanStorySlugs } from '../src/data/germanRelease.mjs';

const root = resolve(process.argv[2] || 'dist');
const report = process.argv[3];
const plan = JSON.parse(await readFile(new URL('../src/data/storyPromotions.json', import.meta.url)));
const copy = JSON.parse(await readFile(new URL('../src/data/germanStoryPageTranslations.json', import.meta.url)));
const pages = new Map();
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.name.endsWith('.html')) {
      const relativePath = relative(root, path).split(sep).join('/');
      const href = relativePath === 'index.html' ? '/' : '/' + relativePath.replace(/index\.html$/, '');
      pages.set(href, { path, html: await readFile(path, 'utf8') });
    }
  }
}
await collect(root);
const publicPages = new Set([...pages].filter(([, p]) => !/name=["']robots["'][^>]*noindex|http-equiv=["']refresh["']/i.test(p.html)).map(([path]) => path));
const errors = [], missingGerman = [], missingEnglish = [], groups = new Set(), danishGermanGroups = new Set();
let links = 0;
for (const [path, page] of pages) {
  if (!publicPages.has(path)) continue;
  const group = translationGroup(path, href => publicPages.has(href));
  if (group.da && group.en && group.de) groups.add(group.da);
  if (group.da && group.de && !group.en) {
    danishGermanGroups.add(group.da);
    if (path === group.da) {
      missingEnglish.push(path);
      errors.push({ path, error: 'English translation required for the common three-language edition' });
    }
  }
  if ((group.da === path || /^\/(?:tema|perioder)\/.+\/$/.test(path)) && !group.de) missingGerman.push(path);
  const nodes = []; walkSync(parse(page.html), node => nodes.push(node));
  const alternates = Object.fromEntries(nodes.filter(n => n.name === 'link' && n.attributes.rel === 'alternate').map(n => [n.attributes.hreflang, n.attributes.href]));
  if (Object.keys(group).length) {
    for (const [lang, destination] of Object.entries(group)) {
      if (alternates[lang] !== 'https://teob.dk' + destination) errors.push({ path, error: 'alternate', lang, destination });
      const switches = nodes.filter(n => n.name === 'a' && n.attributes['data-language'] === lang);
      const current = nodes.some(n => n.name === 'strong' && n.attributes['data-language'] === lang && n.attributes['aria-current'] === 'page');
      if (destination === path ? !current : switches.length !== 1 || switches[0].attributes.href !== destination) errors.push({ path, error: 'language switch', lang, destination });
    }
    if (group.da && alternates['x-default'] !== 'https://teob.dk' + group.da) errors.push({ path, error: 'x-default' });
  }
  for (const node of nodes.filter(n => n.name === 'a' && n.attributes.href)) {
    const href = node.attributes.href.replaceAll('&amp;', '&');
    const url = new URL(href, 'https://teob.dk' + path);
    if (!['https:', 'http:'].includes(url.protocol) || url.hostname !== 'teob.dk') continue;
    links++;
    const destination = decodeURIComponent(url.pathname);
    const target = pages.get(destination) || pages.get(destination.replace(/\/$/, '') + '/');
    const exists = target || await access(join(root, destination)).then(() => true, () => false);
    if (!exists) errors.push({ path, error: 'missing link', href });
    if (target && url.hash && !target.html.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`) && !target.html.includes(`id='${decodeURIComponent(url.hash.slice(1))}'`)) errors.push({ path, error: 'missing fragment', href });
    if (path.startsWith('/de/') && target) {
      const translated = translationGroup(destination, href => publicPages.has(href)).de;
      const inMain = (() => { for (let parent = node.parent; parent; parent = parent.parent) if (parent.name === 'main') return true; return false; })();
      if (inMain && translated && destination !== translated) errors.push({ path, error: 'German reader link uses another language', href, translated });
    }
  }
  if (page.html.includes('data-german-story-source')) errors.push({ path, error: 'incomplete German story' });
}
for (const slug of releasedGermanStorySlugs(copy, plan)) if (!publicPages.has(`/de/geschichten/${slug}/`)) errors.push({ slug, error: 'missing released German story' });
const output = { pages: publicPages.size, threeLanguageGroups: groups.size, danishGermanGroups: danishGermanGroups.size, internalLinks: links, missingGerman, missingEnglish, errors };
if (report) await writeFile(resolve(report), JSON.stringify(output, null, 2));
console.log(JSON.stringify(output));
if (errors.length) process.exitCode = 1;
