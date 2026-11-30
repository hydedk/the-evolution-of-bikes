import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat, access, realpath } from 'node:fs/promises';
import { join, resolve, extname, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { connectTestBrowser } from './run-browser-test.mjs';
import { germanThemes } from '../src/data/germanThemes.mjs';

if (!process.env.TEOB_BROWSER_TEST_ROOT || !process.env.TEOB_BROWSER_URL) throw Error('Use the managed browser runner');
const report = resolve(process.argv[2]);
const qa = join(process.env.TEOB_BROWSER_TEST_ROOT, 'qa');
await mkdir(qa);
await writeFile(join(report, 'QA-PLACERING.json'), JSON.stringify({ qa, temporaryRoot: process.env.TEOB_BROWSER_TEST_ROOT }));
const root = await realpath('dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif' };
const server = createServer(async (request, response) => {
  try {
    const path = join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
    const file = await realpath((await stat(path)).isDirectory() ? join(path, 'index.html') : path);
    if (!file.startsWith(root + sep)) { response.writeHead(403).end(); return; }
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
const origin = 'http://127.0.0.1:' + server.address().port;
let browser, tab;
const views = [], switches = [], filters = [];
try {
  tab = await (await fetch(process.env.TEOB_BROWSER_URL + '/json/new?about:blank', { method: 'PUT' })).json();
  browser = await connectTestBrowser(tab.webSocketDebuggerUrl);
  const send = (method, params) => browser.send(method, params, 60000);
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    assert(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const waitFor = async path => {
    for (let attempt = 0; attempt < 150; attempt++) {
      try { if (await evaluate(`location.pathname===${JSON.stringify(path)}&&document.readyState==='complete'`)) return; } catch {}
      await delay(100);
    }
    throw Error('Navigation timeout: ' + path);
  };
  const review = async () => {
    if (!process.argv.includes('--review')) return;
    const deadline = Date.now() + 90000;
    while (Date.now() < deadline && !await access(join(qa, 'review-complete')).then(() => true, () => false)) await delay(250);
  };
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__qaPostCalls=[];window.__qaMode=200;const originalFetch=window.fetch.bind(window);
    window.fetch=(url,options)=>{
      if(String(options?.method||'GET').toUpperCase()==='POST'){
        window.__qaPostCalls.push({url:String(url),names:[...options.body.keys()],values:['title','place','story','credit','rights_confirmed','editorial_consent','privacy_consent'].map(name=>[name,options.body.get(name)])});
        if(window.__qaMode==='network')return Promise.reject(Error('Simulated network failure'));
        return Promise.resolve(new Response(JSON.stringify(window.__qaMode===200?{id:'QA-123'}:{error:'Dansk fejltekst <img src=x onerror=alert(1)>'}),{status:window.__qaMode,headers:{'Content-Type':'application/json'}}));
      }
      if(String(url).includes('/public-story-comments'))return Promise.resolve(new Response(JSON.stringify({comments:[]}),{headers:{'Content-Type':'application/json'}}));
      return originalFetch(url,options);
    };` });

  const paths = ['/de/deine-geschichte/', '/de/datenschutz/', '/de/themen/', ...Object.keys(germanThemes).map(slug => `/de/themen/${slug}/`), '/de/komponenten/', '/de/komponenten/campagnolo-cambio-corsa/', '/de/komponenten/campagnolo-valentino/', '/de/komponenten/shimano-600-ex-arabesque/', '/de/', '/de/epochen/1940-1949/', '/de/geschichten/par-nummer-syv/'];
  const screenshots = new Set(['/de/deine-geschichte/', '/de/datenschutz/', '/de/themen/kost-traening-og-videnskab/']);
  for (const path of paths) {
    for (const width of [390, 768, 1365]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width === 390 });
      await send('Page.navigate', { url: origin + path });
      await waitFor(path);
      const result = await evaluate(`(async()=>{
        document.querySelector('[data-analytics-settings]')?.click();
        const cookie={title:document.querySelector('#analytics-consent-title')?.textContent,privacy:document.querySelector('.analytics-consent a')?.pathname,settings:document.querySelector('[data-analytics-settings]')?.textContent};
        document.querySelector('[data-analytics-choice="denied"]')?.click();
        const images=[...document.querySelectorAll('img[src]')];images.forEach(i=>i.loading='eager');const badImages=[];await Promise.all(images.map(i=>i.decode().catch(()=>badImages.push(i.currentSrc||i.src))));await document.fonts.ready;
        document.querySelector('[data-analytics-settings]')?.click();
        const cookieOverflow=[...document.querySelectorAll('.analytics-consent h2,.analytics-consent p,.analytics-consent button')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.textContent);
        document.querySelector('[data-analytics-choice="denied"]')?.click();
        const overflow=[...document.querySelectorAll('main h1,main h2,main h3,main p,main label')].filter(e=>!e.closest('[aria-hidden="true"]')&&e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>({text:e.textContent.trim().slice(0,100),client:e.clientWidth,scroll:e.scrollWidth}));
        return {path:location.pathname,width:innerWidth,lang:document.documentElement.lang,h1:document.querySelectorAll('h1').length,header:document.querySelectorAll('[data-site-header="shared"]').length,footer:document.querySelectorAll('[data-site-footer="shared"]').length,logos:document.querySelectorAll('[data-site-logo]').length,canonical:document.querySelector('link[rel="canonical"]')?.href,languages:[...document.querySelectorAll('.site-languages [data-language]')].map(a=>({lang:a.dataset.language,path:a.getAttribute('href')||location.pathname})),alternates:[...document.querySelectorAll('link[rel="alternate"]')].map(a=>({lang:a.hreflang,path:new URL(a.href).pathname})),cookie,cookieOverflow,badImages,overflow,documentOverflow:document.documentElement.scrollWidth>innerWidth+2,posts:window.__qaPostCalls.length};
      })()`);
      if (result.overflow.length || result.documentOverflow) {
        await writeFile(join(report, 'BROWSER-FEJL.json'), JSON.stringify(result, null, 2));
        await writeFile(join(qa, 'layout-fejl.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
        console.log('LAYOUT_QA ' + qa); await review();
      }
      assert.equal(result.lang, 'de'); assert.equal(result.h1, 1); assert.equal(result.header, 1); assert.equal(result.footer, 1); assert.equal(result.logos, 2);
      assert.equal(result.canonical, 'https://teob.dk' + path);
      assert.deepEqual(result.badImages, []); assert.deepEqual(result.overflow, [], path); assert.equal(result.documentOverflow, false, path); assert.equal(result.posts, 0);
      assert.deepEqual(new Set(result.languages.map(l => l.lang)), new Set(['da', 'en', 'de']));
      for (const language of result.languages) assert(result.alternates.some(a => a.lang === language.lang && a.path === language.path));
      assert.deepEqual(result.cookie, { title: 'Cookies und Messung', privacy: '/de/datenschutz/', settings: 'Cookie-Einstellungen' });
      assert.deepEqual(result.cookieOverflow, [], path + ': cookie controls overflow');
      views.push(result);
      if (screenshots.has(path) && width !== 768) {
        const name = path.replaceAll('/', '_') + width;
        await writeFile(join(qa, name + '.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
        await evaluate(`document.documentElement.style.scrollBehavior='auto';document.querySelector('main .reader-story-layout,main .privacy-body,main .content-explorer')?.scrollIntoView({behavior:'instant',block:'start'});new Promise(requestAnimationFrame)`);
        await writeFile(join(qa, name + '-body.png'), Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      }
    }
    if (path.startsWith('/de/themen/')) {
      const filtered = await evaluate(`(async()=>{
        const root=document.querySelector('[data-content-explorer]'),search=root.querySelector('[data-content-search]'),form=root.querySelector('form'),count=root.querySelector('[data-content-count]');
        const before=[...root.querySelectorAll('[data-content-card]')].filter(c=>!c.hidden).length;
        search.value='zzzz-kein-treffer-98765';search.dispatchEvent(new Event('input',{bubbles:true}));
        const zero={count:count.textContent,empty:!root.querySelector('[data-content-empty]').hidden,visible:[...root.querySelectorAll('[data-content-card]')].filter(c=>!c.hidden).length};
        form.reset();await new Promise(r=>setTimeout(r,25));
        return {before,zero,after:[...root.querySelectorAll('[data-content-card]')].filter(c=>!c.hidden).length,count:count.textContent,links:[...root.querySelectorAll('[data-content-card]')].map(a=>a.pathname),years:[...root.querySelectorAll('[data-content-card]')].map(a=>Number(a.dataset.year))};
      })()`);
      assert(filtered.before > 0); assert.equal(filtered.zero.visible, 0); assert.equal(filtered.zero.empty, true); assert.match(filtered.zero.count, /0 Einträge angezeigt/); assert.equal(filtered.after, filtered.before); assert.match(filtered.count, /Einträge angezeigt/);
      assert(filtered.links.every(href => href.startsWith('/de/'))); assert.deepEqual(filtered.years, [...filtered.years].sort((a, b) => a - b)); filters.push({ path, ...filtered });
    }
    for (const lang of ['da', 'en']) {
      const target = await evaluate(`document.querySelector('.site-languages a[data-language="${lang}"]').pathname`);
      await evaluate(`setTimeout(()=>document.querySelector('.site-languages a[data-language="${lang}"]').click(),0)`); await waitFor(target);
      const back = await evaluate(`({language:document.documentElement.lang,path:document.querySelector('.site-languages a[data-language="de"]').pathname})`);
      assert.equal(back.language, lang); assert.equal(back.path, path);
      await evaluate(`setTimeout(()=>document.querySelector('.site-languages a[data-language="de"]').click(),0)`); await waitFor(path); switches.push({ path, lang, target });
    }
    console.log('Checked ' + path);
  }

  await send('Page.navigate', { url: origin + '/de/deine-geschichte/' }); await waitFor('/de/deine-geschichte/');
  const formResults = await evaluate(`(async()=>{
    const form=document.querySelector('.reader-story-form'),input=form.querySelector('[name="images"]'),summary=document.querySelector('#file-summary'),status=document.querySelector('#form-status');
    const fields=root=>[...root.querySelectorAll('input,textarea,select')].map(e=>({name:e.name,type:e.type,required:e.required,maxLength:e.maxLength,minLength:e.minLength,multiple:e.multiple||false,accept:e.accept||'',options:e.tagName==='SELECT'?[...e.options].map(o=>o.value):[]}));
    const source=new DOMParser().parseFromString(await(await fetch('/fortael-din-historie/')).text(),'text/html').querySelector('.reader-story-form');
    const structure={source:fields(source),translated:fields(form),endpoint:form.dataset.submissionUrl,sourceEndpoint:source.dataset.submissionUrl};
    form.reportValidity();const required=form.querySelector('[name="title"]').validationMessage;
    const change=field=>field.dispatchEvent(new Event('input',{bubbles:true}));const email=form.querySelector('[name="email"]');email.value='ungueltig';change(email);email.reportValidity();const invalidEmail=email.validationMessage;
    let files=new DataTransfer();for(let n=0;n<9;n++)files.items.add(new File(['x'],'bild'+n+'.png',{type:'image/png'}));input.files=files.files;input.dispatchEvent(new Event('change',{bubbles:true}));const tooMany=summary.textContent;
    files=new DataTransfer();files.items.add(new File([new Uint8Array(10*1024*1024+1)],'gross.png',{type:'image/png'}));input.files=files.files;input.dispatchEvent(new Event('change',{bubbles:true}));const tooLarge=summary.textContent;
    files=new DataTransfer();files.items.add(new File(['x'],'bild.png',{type:'image/png'}));input.files=files.files;input.dispatchEvent(new Event('change',{bubbles:true}));const oneImage=summary.textContent;input.value='';
    const fill=()=>{for(const [name,value]of Object.entries({title:'QA Geschichte',place:'QA Ort',story:'Dies ist eine simulierte Einsendung für die lokale Prüfung.',name:'QA Leser',email:'qa@example.invalid',credit:'anonymous'})){const e=form.elements.namedItem(name);e.value=value;change(e)}for(const name of ['rights_confirmed','editorial_consent','privacy_consent']){const e=form.elements.namedItem(name);e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}))}};
    const outcomes=[];
    for(const mode of [400,413,422,429,'network',200]){
      fill();window.__qaMode=mode;form.requestSubmit();for(let n=0;n<100&&form.querySelector('button[type="submit"]').disabled&&mode!==200;n++)await new Promise(r=>setTimeout(r,10));if(mode===200)await new Promise(r=>setTimeout(r,25));
      outcomes.push({mode,text:status.textContent,disabled:form.querySelector('button[type="submit"]').disabled,htmlInjected:!!status.querySelector('img')});
    }
    return {structure,required,invalidEmail,tooMany,tooLarge,oneImage,outcomes,mockedPosts:window.__qaPostCalls,realPosts:0};
  })()`);
  assert.deepEqual(formResults.structure.translated, formResults.structure.source); assert.equal(formResults.structure.endpoint, formResults.structure.sourceEndpoint);
  assert.match(formResults.required, /Bitte fülle/); assert.match(formResults.invalidEmail, /gültige E-Mail-Adresse/);
  assert.match(formResults.tooMany, /höchstens acht/); assert.match(formResults.tooLarge, /größer als 10 MB/); assert.equal(formResults.oneImage, '1 Bild ausgewählt.');
  assert.equal(formResults.mockedPosts.length, 6);
  for (const outcome of formResults.outcomes) {
    assert.equal(outcome.htmlInjected, false); assert.doesNotMatch(outcome.text, /Dansk fejltekst/);
    if (outcome.mode === 200) { assert.match(outcome.text, /Vielen Dank.*QA-123/); assert.equal(outcome.disabled, true); }
    else { assert.match(outcome.text, /Die Geschichte wurde nicht gesendet/); assert.equal(outcome.disabled, false); }
  }
  await writeFile(join(report, 'BROWSER-KONTROL.json'), JSON.stringify({ origin, views, switches, filters, formResults, actualSubmissions: 0 }, null, 2));
  console.log(`VISUAL_QA ${qa}`); await review();
} finally {
  browser?.close();
  if (tab) await fetch(process.env.TEOB_BROWSER_URL + '/json/close/' + tab.id).catch(() => {});
  server.closeAllConnections(); await new Promise(resolveClose => server.close(resolveClose));
}
