import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connectTestBrowser } from './run-browser-test.mjs';

if (!process.env.TEOB_BROWSER_TEST_ROOT || !process.env.TEOB_BROWSER_URL) throw Error('Use the managed browser runner');
const report = resolve(process.argv[2]);
const origin = process.argv[3] || 'http://127.0.0.1:4330';
const qa = join(process.env.TEOB_BROWSER_TEST_ROOT, 'qa');
await mkdir(qa);
await writeFile(join(report, 'QA-PLACERING.json'), JSON.stringify({ qa, temporaryRoot: process.env.TEOB_BROWSER_TEST_ROOT }));
const sample = ['/', '/de/', '/en/', '/de/ueber/', '/om/', '/en/about/', '/en/stories/7-eleven-europa/', '/de/geschichten/', '/de/epochen/', '/de/epochen/1940-1949/', '/de/epochen/1970-1979/', '/de/fahrraeder/', '/de/fahrraeder/stella-veneta/', '/de/fahrraeder/giame/', '/de/komponenten/', '/de/komponenten/campagnolo-cambio-corsa/', '/de/komponenten/campagnolo-valentino/', '/de/komponenten/shimano-600-ex-arabesque/', '/de/geschichten/par-nummer-syv/', '/de/geschichten/soeren-lilholt-angrebslyst/', '/de/geschichten/jean-robic-vender-touren-1947/', '/de/geschichten/hjelm-regler-sikkerhed/'];
const englishAdditions = JSON.parse(await readFile(new URL('../src/data/englishStoryPageTranslations.json', import.meta.url), 'utf8'));
sample.push(...Object.keys(englishAdditions).map(slug => '/en/stories/' + slug + '/'));
const shots = new Set(['/en/stories/eugene-christophe-smedjen-1913/', '/en/stories/apoteket-paa-styret/', '/de/', '/de/geschichten/par-nummer-syv/', '/de/geschichten/soeren-lilholt-angrebslyst/', '/de/komponenten/campagnolo-valentino/']);
const tab = await (await fetch(process.env.TEOB_BROWSER_URL + '/json/new?about:blank', { method: 'PUT' })).json();
const browser = await connectTestBrowser(tab.webSocketDebuggerUrl);
const send = (method, params) => browser.send(method, params, 60000);
const evaluate = async expression => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  assert(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
  return result.result.value;
};
const waitFor = async path => {
  for (let i = 0; i < 150; i++) {
    try { if (await evaluate(`location.pathname===${JSON.stringify(path)}&&document.readyState==='complete'`)) return; } catch {}
    await delay(100);
  }
  throw Error('Navigation timeout: ' + path);
};
const results = [], switches = [];
try {
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__qaPosts=0;const originalFetch=window.fetch.bind(window);window.fetch=(url,options)=>{if(String(options?.method||'GET').toUpperCase()==='POST'){window.__qaPosts++;return Promise.reject(Error('QA prevents submissions'));}if(String(url).includes('/public-story-comments'))return Promise.resolve(new Response(JSON.stringify({comments:[]}),{headers:{'Content-Type':'application/json'}}));return originalFetch(url,options);};` });
  for (const path of sample) {
    for (const width of [390, 768, 1365]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width === 390 });
      await send('Page.navigate', { url: origin + path });
      await waitFor(path);
      const result = await evaluate(`(async()=>{
        document.querySelector('[data-analytics-choice="denied"]')?.click();
        const images=[...document.querySelectorAll('img[src]')]; images.forEach(i=>i.loading='eager'); const badImages=[];
        await Promise.all(images.map(i=>i.decode().catch(()=>badImages.push(i.currentSrc||i.src))));await document.fonts.ready;await new Promise(requestAnimationFrame);
        const overflow=[...document.querySelectorAll('main h1,main h2,main h3,main p,main figcaption,main label')].filter(e=>!e.closest('[aria-hidden="true"]')&&e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>({text:e.textContent.trim().slice(0,120),client:e.clientWidth,scroll:e.scrollWidth,font:getComputedStyle(e).fontSize}));
        return {path:location.pathname,width:innerWidth,lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,headers:document.querySelectorAll('[data-site-header="shared"]').length,footers:document.querySelectorAll('[data-site-footer="shared"]').length,logos:document.querySelectorAll('[data-site-logo]').length,robots:document.querySelector('meta[name="robots"]')?.content||null,canonical:document.querySelector('link[rel="canonical"]')?.href,alternates:[...document.querySelectorAll('link[rel="alternate"]')].map(l=>({lang:l.hreflang,path:new URL(l.href).pathname})),languages:[...document.querySelectorAll('.site-languages [data-language]')].map(a=>({lang:a.dataset.language,path:a.getAttribute('href')||location.pathname})),overflow,documentOverflow:document.documentElement.scrollWidth>innerWidth+2,badImages,imageCount:images.length,comments:document.querySelector('[data-story-comments]')?.dataset.language,posts:window.__qaPosts,placeholder:!!document.querySelector('[data-german-story-source]')};
      })()`);
      if (result.overflow.length || result.documentOverflow) {
        await writeFile(join(report, 'BROWSER-LAYOUT-FEJL.json'), JSON.stringify(result, null, 2));
        await writeFile(join(qa, 'layout-failure.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
        console.log('LAYOUT_QA ' + qa);
        if (process.argv.includes('--review')) {
          const deadline = Date.now() + 90000;
          while (Date.now() < deadline && !await access(join(qa, 'review-complete')).then(()=>true,()=>false)) await delay(250);
        }
      }
      assert.equal(result.path, path); assert.equal(result.h1, 1, path); assert.equal(result.headers, 1); assert.equal(result.footers, 1); assert.equal(result.logos, 2);
      assert.equal(result.robots, null, path); assert.equal(result.canonical, 'https://teob.dk' + path);
      assert.deepEqual(result.badImages, [], path); assert.deepEqual(result.overflow, [], path); assert.equal(result.documentOverflow, false, path);
      assert.equal(result.posts, 0); assert.equal(result.placeholder, false);
      assert.deepEqual(new Set(result.languages.map(l=>l.lang)), new Set(['da','en','de']), path);
      for (const language of result.languages) assert(result.alternates.some(a=>a.lang===language.lang&&a.path===language.path), path + ': alternate/switch mismatch');
      if (path.startsWith('/de/geschichten/') && path !== '/de/geschichten/') assert.equal(result.comments, 'de', path);
      results.push(result);
      if (shots.has(path) && width !== 768) {
        const name = path.replaceAll('/', '_') + width;
        await writeFile(join(qa, name + '.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
        await evaluate(`document.documentElement.style.scrollBehavior='auto';document.querySelector('main .related-discovery,main .component-facts,main .home-stories')?.scrollIntoView({behavior:'instant',block:'start'});new Promise(requestAnimationFrame)`);
        await writeFile(join(qa, name + '-body.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      }
    }
    if (path.startsWith('/de/')) {
      for (const lang of ['da', 'en']) {
        const destination = await evaluate(`document.querySelector('.site-languages a[data-language="${lang}"]').pathname`);
        await evaluate(`setTimeout(()=>document.querySelector('.site-languages a[data-language="${lang}"]').click(),0)`);
        await waitFor(destination);
        const back = await evaluate(`({language:document.documentElement.lang,path:document.querySelector('.site-languages a[data-language="de"]').pathname})`);
        assert.equal(back.language, lang); assert.equal(back.path, path);
        await evaluate(`setTimeout(()=>document.querySelector('.site-languages a[data-language="de"]').click(),0)`);
        await waitFor(path); switches.push({ path, lang, destination });
      }
    }
    await writeFile(join(report, 'BROWSER-KONTROL.json'), JSON.stringify({ results, switches }, null, 2));
    console.log('Checked ' + path);
  }
  console.log(`VISUAL_QA ${qa}`);
  if (process.argv.includes('--review')) {
    const deadline = Date.now() + 90000;
    while (Date.now() < deadline && !await access(join(qa, 'review-complete')).then(()=>true,()=>false)) await delay(250);
  }
} finally {
  browser.close();
  await fetch(process.env.TEOB_BROWSER_URL + '/json/close/' + tab.id).catch(()=>{});
}
