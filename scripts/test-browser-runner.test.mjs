import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { access, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { testDirectory } from './test-temp-directory.mjs';
import { findTestBrowser } from './run-browser-test.mjs';

let browser;
try { browser = await findTestBrowser(); } catch {}
const helper = new URL('./run-browser-test.mjs', import.meta.url).href;

async function fixture(t, scenario) {
  const directory = await testDirectory(t, 'teob-browser-regression-');
  const report = join(directory, 'worker.json');
  const sentinel = join(directory, 'draft.txt');
  await writeFile(sentinel, 'Bevar kladden og historikken');
  const worker = join(directory, 'worker.mjs');
  await writeFile(worker, `import {mkdir,writeFile} from 'node:fs/promises';
    import {join} from 'node:path';
    const root=process.env.TEOB_BROWSER_TEST_ROOT;
    await mkdir(join(root,'profile','test-cache'),{recursive:true});
    await writeFile(join(root,'profile','test-cache','model.bin'),Buffer.alloc(1024));
    await writeFile(process.env.TEOB_REPORT,JSON.stringify({root,pid:Number(process.env.TEOB_BROWSER_PID),
      debug:process.env.TEOB_BROWSER_URL,temp:process.env.TEMP,compile:process.env.NODE_DISABLE_COMPILE_CACHE}));
    if(${JSON.stringify(scenario)}==='assertion')throw Error('Deliberate browser assertion');
    if(${JSON.stringify(scenario)}==='exit')process.exit(7);
    if(${JSON.stringify(scenario)}==='browser-exit'){
      const info=await (await fetch(process.env.TEOB_BROWSER_URL+'/json/version')).json();
      const socket=new WebSocket(info.webSocketDebuggerUrl);
      socket.addEventListener('open',()=>socket.send(JSON.stringify({id:1,method:'Browser.close'})));
      setInterval(()=>{},1000);
    }
    else if(['timeout','SIGINT','SIGTERM'].includes(${JSON.stringify(scenario)}))setInterval(()=>{},1000);
    else { const response=await fetch(process.env.TEOB_BROWSER_URL+'/json/version');
      if(!response.ok)throw Error('Browser is not available'); }
  `);
  const launcher = join(directory, 'launcher.mjs');
  await writeFile(launcher, `import {runBrowserTest} from ${JSON.stringify(helper)};
    import {access} from 'node:fs/promises';
    let timer;
    if(['SIGINT','SIGTERM'].includes(${JSON.stringify(scenario)}))timer=setInterval(async()=>{
      try{await access(process.env.TEOB_REPORT);clearInterval(timer);process.emit(${JSON.stringify(scenario)});}catch{}
    },30);
    try{process.exitCode=await runBrowserTest(${JSON.stringify(worker)},[],{timeoutMs:${scenario === 'timeout' ? 6000 : 30000},
      browserExecutable:${JSON.stringify(scenario === 'startup' ? join(directory, 'missing-browser.exe') : browser)}});}
    catch(error){console.error(error.message);process.exitCode=1;}
    finally{clearInterval(timer);}
  `);
  const child = spawn(process.execPath, [launcher], { windowsHide: true, env: { ...process.env, TEMP: directory,
    TMP: directory, TMPDIR: directory, TEOB_REPORT: report, NODE_DISABLE_COMPILE_CACHE: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', chunk => { output += chunk; });
  child.stderr.on('data', chunk => { output += chunk; });
  const watchdog = setTimeout(() => child.kill(), 45000);
  const code = await new Promise((resolve, reject) => { child.once('error', reject); child.once('close', resolve); });
  clearTimeout(watchdog);
  assert.equal(code, scenario === 'success' ? 0 : scenario === 'exit' ? 7 : 1, output);
  assert.deepEqual((await readdir(directory)).filter(name => name.startsWith('teob-browser-test-')), [], output);
  assert.equal(await readFile(sentinel, 'utf8'), 'Bevar kladden og historikken');
  if (scenario !== 'startup') {
    const state = JSON.parse(await readFile(report, 'utf8'));
    assert.equal(state.compile, '1');
    assert.ok(state.temp.startsWith(state.root));
    assert.match(state.debug, /^http:\/\/127\.0\.0\.1:\d+$/);
    await assert.rejects(access(state.root), { code: 'ENOENT' });
    assert.throws(() => process.kill(state.pid, 0), { code: 'ESRCH' });
    await new Promise(resolve => setTimeout(resolve, 200));
    await assert.rejects(access(state.root), { code: 'ENOENT' });
  }
}

test('browser startup failure cleans the owned profile without touching neighbours', async t => fixture(t, 'startup'));
for (const scenario of ['success', 'assertion', 'exit', 'browser-exit', 'timeout', 'SIGINT', 'SIGTERM']) {
  test(`real browser and all its caches are removed: ${scenario}`, { skip: !browser && 'Chrome/Edge is not installed' }, async t => fixture(t, scenario));
}

test('new browser checks must use the managed runner instead of fixed profiles and ports', async () => {
  // Private tools are optional in the public checkout; inspect them when present.
  const pending = ['scripts', 'local-editorial', 'race-admin'].map(path => new URL(`../${path}/`, import.meta.url)).filter(existsSync);
  while (pending.length) {
    const root = pending.pop();
    for (const entry of await readdir(root, { withFileTypes: true })) {
      if (entry.name.includes('-hyde-dk') || entry.name.includes(' - Kopi')) continue;
      const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), root);
      if (entry.isDirectory()) { pending.push(path); continue; }
      if (!/\.(mjs|cjs|js|ps1)$/.test(entry.name) || ['run-browser-test.mjs', 'test-browser-runner.test.mjs'].includes(entry.name)) continue;
      const code = await readFile(path, 'utf8');
      assert.doesNotMatch(code, /--user-data-dir|--remote-debugging-port|launchPersistentContext|chromium\.launch|puppeteer\.launch/, path.href + ' must use the owned browser runner');
      if (/^browser-.*\.mjs$/.test(entry.name) || /webSocketDebuggerUrl|connectTestBrowser\s*\(|connectOverCDP|\/json\/new/.test(code)) {
        assert.match(code, /TEOB_BROWSER_URL/, path.href + ' must use the runner browser');
        assert.doesNotMatch(code, /127\.0\.0\.1:92\d\d/, path.href + ' must not use a shared debug port');
      }
    }
  }
});
