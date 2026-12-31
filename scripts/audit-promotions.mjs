import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { latestPromotions, promotionIsDue, promotionLanguages } from '../src/data/storyPromotion.mjs';
import { isUnreleasedHref } from '../src/data/publicationBoundary.mjs';
const root = new URL('../dist/', import.meta.url);
const plan = JSON.parse(await readFile(new URL('../src/data/storyPromotions.json',import.meta.url),'utf8'));
const now = new Date();
const pending = plan.entries.filter(e=>!promotionIsDue(e,plan,now));
const htmlFiles = [];
async function collect(dir) {
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    const path = join(dir,entry.name);
    if (entry.isDirectory()) {
      await collect(path);
    } else if(entry.name.endsWith('.html')) htmlFiles.push(path);
  }
}
// A direct existence check also works with Windows file URLs.
const top = await readdir(root);

const englishBikes = await readdir(new URL('en/bikes/',root));

if ((await readdir(new URL('en/',root))).includes('brands')) throw new Error('English brand overview must not ship');
await readFile(new URL('en/bikes/index.html',root));
for (const file of await readdir(new URL('../src/pages/en/bikes/',import.meta.url))) {
  if (file.endsWith('.astro') && !file.startsWith('[') && file !== 'index.astro') await readFile(new URL(`en/bikes/${file.slice(0,-6)}/index.html`,root));
}
if(top.includes('bikes')) throw new Error('Brand work pages must not ship');
if(top.includes('teams')) throw new Error('Team work pages must not ship');
if ((await readdir(new URL('en/',root))).includes('riders')) throw new Error('English rider work pages must not ship');
if ((await readdir(new URL('en/',root))).includes('races')) throw new Error('English race work pages must not ship');
if(top.includes('loeb')) throw new Error('Race work pages must not ship');
const { fileURLToPath } = await import('node:url');
await collect(fileURLToPath(root));
for(const entry of plan.entries) {
  const prefixes = entry.publishAt ? promotionLanguages(entry).map(lang=>({da:'historier',en:'en/stories',de:'de/geschichten'}[lang])) : ['historier','en/stories'];
  if (entry.languages && !entry.languages.includes('de')) {
    if (await access(new URL('de/geschichten/'+entry.slug+'/index.html',root)).then(()=>true,()=>false)) throw Error('Unapproved German story generated: '+entry.slug);
  }
  if (entry.publishAt && pending.includes(entry)) {
    for (const prefix of prefixes) {
      const page = new URL(prefix+'/'+entry.slug+'/index.html',root);
      const exists = await access(page).then(()=>true, error=>{ if (error.code==='ENOENT') return false; throw error; });
      if (exists) throw new Error('Article generated before its publication time: '+page);
    }
    continue;
  }
  for(const prefix of prefixes) {
    await readFile(new URL(`${prefix}/${entry.slug}/index.html`,root));
  }
}
const publicHtml = [];
for(const file of htmlFiles) {
  const normalizedPath = file.replaceAll('\\','/');
  if (normalizedPath.includes('/dist/admin/')) continue;
  const html = await readFile(file,'utf8');
  const pagePath = '/' + normalizedPath.split('/dist/')[1].replace(/index\.html$/, '');
  if (isUnreleasedHref(pagePath)) throw new Error('Work page must not ship: '+pagePath);
  for (const [, href] of html.matchAll(/\bhref=["']([^"']+)["']/gi)) {
    if (isUnreleasedHref(href)) throw new Error('Link to held section: '+href+' in '+file);
  }
  if (/<html\b/i.test(html) && !/name=["']robots["'][^>]*noindex/i.test(html) && !/http-equiv=["']refresh["']/i.test(html)) {
    const lang = html.match(/<html[^>]+lang=["']([^"']+)/)?.[1];
    const nav = html.match(/<nav\b[^>]*class=["']site-main-menu["'][^>]*>(.*?)<\/nav>/s)?.[1];
    const destinations = [...(nav || '').matchAll(/href=["']([^"']+)/g)].map(([, href])=>href);
    const expected = lang === 'en' ? ['/en/stories/','/en/periods/','/en/bikes/','/en/about/']
      : lang === 'de' ? ['/de/geschichten/','/de/epochen/','/de/fahrraeder/','/de/ueber/']
      : ['/historier/','/perioder/','/cykler/','/om/'];
    if (JSON.stringify(destinations) !== JSON.stringify(expected)) throw new Error('Unexpected public menu: '+file);
    if ((html.match(/data-site-logo=/g)||[]).length !== 2) throw new Error('Header/footer logo missing: '+file);
    if (/<meta[^>]+property=["']og:image["'][^>]+teob-logo-2026/i.test(html)) throw new Error('Logo used instead of article image: '+file);
  }
  publicHtml.push({ path: normalizedPath, html });
  for(const entry of pending) {
    // The two direct article pages may link to each other via the language switch.
    const normalized = file.replaceAll('\\','/');
    if(normalized.endsWith(`/${entry.slug}/index.html`)) continue;
    for(const prefix of ['historier','en/stories','de/geschichten']) {
      if(html.includes(`/${prefix}/${entry.slug}/`)) throw new Error(`Premature discovery link: ${entry.slug} in ${file}`);
    }
  }
}
const due = plan.entries.filter(e=>!pending.includes(e));
for (const entry of due) {
  for (const [prefix, archive, period, theme] of [
    ['historier','historier','perioder','tema'],
    ['en/stories','en/stories','en/periods','en/themes'],
  ]) {
    const link = `/${prefix}/${entry.slug}/`;
    const archiveHtml = await readFile(new URL(`${archive}/index.html`,root),'utf8');
    if (!archiveHtml.includes(link)) throw new Error(`Promoted story missing from archive: ${link}`);
    for (const section of [period,theme]) {
      if (!publicHtml.some(page=>page.path.includes(`/dist/${section}/`) && page.html.includes(link))) {
        throw new Error(`Promoted story missing from ${section}: ${link}`);
      }
    }
  }
}
for (const entry of latestPromotions(plan, now)) {
  for (const language of promotionLanguages(entry)) {
    const [home, archive] = {da:['','historier'], en:['en/','en/stories'], de:['de/','de/geschichten']}[language];
    for (const path of [home, archive + '/']) {
      const html = await readFile(new URL(path + 'index.html',root),'utf8');
      if (!html.includes('/'+archive+'/'+entry.slug+'/')) throw new Error('Missing promotion on /'+path+': '+entry.slug);
    }
  }
}
const sitemap = await readFile(new URL('sitemap.xml',root),'utf8');
if (sitemap.includes('/en/brands/')) throw new Error('English brand work pages in sitemap');
if(sitemap.includes('/loeb/') || sitemap.includes('/en/races/')) throw new Error('Race work pages in sitemap');
if(sitemap.includes('/en/riders/')) throw new Error('English rider work pages in sitemap');
for (const [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) if (isUnreleasedHref(url)) throw new Error('Held section in sitemap: '+url);
console.log('Promotion output check passed: timed publication, shared header/footer/logo, four public menu items, no held sections or links.');

// All four pages in the approved Willard package share one release boundary.
const willard=plan.entries.find(entry=>entry.id==='hist-000540');
if(willard){
  const paths=['historier/frances-willard-gladys/','en/stories/frances-willard-gladys/','de/geschichten/frances-willard-gladys/','de/epochen/1800-1899/'];
  const released=promotionIsDue(willard,plan,now);
  for(const path of paths){
    const present=await access(new URL(path+'index.html',root)).then(()=>true,error=>{if(error.code==='ENOENT')return false;throw error;});
    if(present!==released)throw Error('Willard package release boundary mismatch: '+path);
    if(!released && publicHtml.some(page=>page.html.includes('/'+path)))throw Error('Premature Willard package link: '+path);
    if(released){
      const html=await readFile(new URL(path+'index.html',root),'utf8');
      for(const lang of ['da','en','de','x-default'])if(!html.includes('hreflang="'+lang+'"'))throw Error('Willard alternate missing: '+path+' '+lang);
    }
  }
  if(released){
    const german=await readFile(new URL(paths[2]+'index.html',root),'utf8');
    const period=await readFile(new URL(paths[3]+'index.html',root),'utf8');
    if(!german.includes('/'+paths[3])||!period.includes('/'+paths[2]))throw Error('Willard and German period must link to each other.');
    for(const path of ['perioder/1800-1899/','en/periods/1800-1899/'])if(!(await readFile(new URL(path+'index.html',root),'utf8')).includes('/'+paths[3]))throw Error('Reciprocal German period link missing: '+path);
  }
  console.log('Willard package: all three story languages and German period obey the same release boundary.');
}
