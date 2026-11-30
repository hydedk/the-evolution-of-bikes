import { access, mkdir, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { temporaryDirectory } from './test-temp-directory.mjs';

export async function findTestBrowser() {
  const candidates = process.env.TEOB_TEST_BROWSER ? [process.env.TEOB_TEST_BROWSER] : process.platform === 'win32'
    ? ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
    : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  for (const candidate of candidates) {
    try { await access(candidate, constants.X_OK); return candidate; }
    catch (error) { if (!['ENOENT', 'EACCES'].includes(error.code)) throw error; }
  }
  throw new Error('Ingen testbrowser fundet. Angiv Chrome/Edge med TEOB_TEST_BROWSER.');
}

export async function connectTestBrowser(url) {
  const socket = new WebSocket(url);
  const pending = new Map();
  let sequence = 0;
  const disconnected = () => {
    for (const entry of pending.values()) { clearTimeout(entry.timer); entry.reject(new Error('Browser connection closed')); }
    pending.clear();
  };
  socket.addEventListener('close', disconnected);
  socket.addEventListener('error', disconnected);
  await new Promise((resolveOpen, reject) => {
    const timer = setTimeout(() => { socket.close(); reject(new Error('Browser connection timeout')); }, 5000);
    socket.addEventListener('open', () => { clearTimeout(timer); resolveOpen(); }, { once: true });
    socket.addEventListener('error', () => { clearTimeout(timer); reject(new Error('Browser connection failed')); }, { once: true });
  });
  socket.addEventListener('message', event => {
    const response = JSON.parse(event.data);
    const entry = pending.get(response.id);
    if (!entry) return;
    clearTimeout(entry.timer);
    pending.delete(response.id);
    if (response.error) entry.reject(new Error(JSON.stringify(response.error))); else entry.resolve(response.result);
  });
  return {
    send(method, params = {}, timeoutMs = 15000) {
      if (socket.readyState !== WebSocket.OPEN) return Promise.reject(new Error('Browser connection closed'));
      const id = ++sequence;
      return new Promise((resolveCommand, reject) => {
        const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Browser timeout: ${method}`)); }, timeoutMs);
        pending.set(id, { resolve: resolveCommand, reject, timer });
        socket.send(JSON.stringify({ id, method, params }));
      });
    },
    close() { socket.close(); disconnected(); },
  };
}

export async function browserCommand(url, method, params = {}, timeoutMs = 5000) {
  const connection = await connectTestBrowser(url);
  try { return await connection.send(method, params, timeoutMs); }
  finally { connection.close(); }
}

function start(executable, args, options) {
  const child = spawn(executable, args, { windowsHide: true, ...options });
  const tracked = { child, done: false };
  tracked.closed = new Promise(resolveClosed => {
    child.once('error', error => { tracked.done = true; resolveClosed({ error }); });
    child.once('close', (code, signal) => { tracked.done = true; resolveClosed({ code, signal }); });
  });
  return tracked;
}

async function stopChild(tracked) {
  if (!tracked || tracked.done) return;
  tracked.child.kill('SIGTERM');
  if (!await Promise.race([tracked.closed.then(() => true), delay(3000, undefined, { ref: false }).then(() => false)])) {
    tracked.child.kill('SIGKILL');
    if (!await Promise.race([tracked.closed.then(() => true), delay(3000, undefined, { ref: false }).then(() => false)])) {
      throw new Error('Testprocessen kunne ikke stoppes; testmappen bevares.');
    }
  }
}

export async function runBrowserTest(script, args = [], { timeoutMs = 90000, browserExecutable, signal } = {}) {
  if (!Number.isFinite(timeoutMs) || timeoutMs < 1) throw new Error('Invalid browser test timeout');
  const entry = resolve(script);
  await access(entry);
  const owned = await temporaryDirectory('teob-browser-test-');
  const root = owned.directory;
  const controller = new AbortController();
  const interrupt = () => controller.abort(new Error('Browsertest afbrudt (SIGINT).'));
  const terminate = () => controller.abort(new Error('Browsertest afbrudt (SIGTERM).'));
  const externalAbort = () => controller.abort(signal.reason || new Error('Browsertest afbrudt.'));
  process.on('SIGINT', interrupt);
  process.on('SIGTERM', terminate);
  signal?.addEventListener('abort', externalAbort, { once: true });
  if (signal?.aborted) externalAbort();
  const timer = setTimeout(() => controller.abort(new Error('Browsertest overskred sin timeout.')), timeoutMs);
  let browser, worker, browserSocket, execution;
  const cancelled = new Promise((_, reject) => {
    if (controller.signal.aborted) reject(controller.signal.reason);
    else controller.signal.addEventListener('abort', () => reject(controller.signal.reason), { once: true });
  });
  try {
    execution = (async () => {
      const profile = join(root, 'profile');
      const temporary = join(root, 'tmp');
      const downloads = join(root, 'downloads');
      await Promise.all([profile, temporary, downloads].map(path => mkdir(path)));
      const executable = browserExecutable || await findTestBrowser();
      controller.signal.throwIfAborted();
      const env = { ...process.env, TEMP: temporary, TMP: temporary, TMPDIR: temporary,
        XDG_CACHE_HOME: join(root, 'cache'), NODE_DISABLE_COMPILE_CACHE: '1' };
      delete env.NODE_COMPILE_CACHE;
      browser = start(executable, ['--headless=new', '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0',
        `--user-data-dir=${profile}`, `--disk-cache-dir=${join(root, 'http-cache')}`, '--disable-background-networking',
        '--disable-component-update', '--disable-sync', '--disable-extensions', '--no-first-run', '--no-default-browser-check',
        '--password-store=basic', '--use-mock-keychain', 'about:blank'], { env, stdio: 'ignore' });
      const startupDeadline = Date.now() + 20000;
      let debugURL;
      while (!debugURL) {
        controller.signal.throwIfAborted();
        if (browser.done) {
          const result = await browser.closed;
          throw result.error || new Error(`Testbrowser afsluttede under opstart (${result.code}).`);
        }
        if (Date.now() > startupDeadline) throw new Error('Testbrowser kunne ikke starte inden for 20 sekunder.');
        try {
          const [port, socketPath] = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).trim().split(/\r?\n/);
          if (!/^\d+$/.test(port) || !socketPath?.startsWith('/devtools/browser/')) throw new Error('Ugyldig browseradresse.');
          debugURL = `http://127.0.0.1:${port}`;
          browserSocket = `ws://127.0.0.1:${port}${socketPath}`;
        } catch (error) {
          // Chrome can briefly lock this file while announcing its debug port on Windows.
          if (!['ENOENT', 'EBUSY'].includes(error.code)) throw error;
          await delay(50, undefined, { signal: controller.signal });
        }
      }
      await browserCommand(browserSocket, 'Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
      controller.signal.throwIfAborted();
      worker = start(process.execPath, [entry, ...args], { env: { ...env, TEOB_BROWSER_URL: debugURL,
        TEOB_BROWSER_TEST_ROOT: root, TEOB_BROWSER_DOWNLOADS: downloads, TEOB_BROWSER_PID: String(browser.child.pid) }, stdio: 'inherit' });
      const result = await Promise.race([worker.closed, browser.closed.then(status => {
        throw status.error || new Error('Testbrowseren lukkede, før testen var afsluttet.');
      })]);
      if (result.error) throw result.error;
      if (result.signal) throw new Error(`Browsertesten blev stoppet (${result.signal}).`);
      return result.code;
    })();
    return await Promise.race([execution, cancelled]);
  } finally {
    controller.abort(new Error('Browsertest afsluttet.'));
    clearTimeout(timer);
    // Never clean up a shared browser or a profile supplied by another task.
    // Wait for our worker and browser to release files before removing our root.
    let stopped = false;
    try {
      try { await stopChild(worker); }
      finally {
        if (browser && !browser.done && browserSocket) {
          await browserCommand(browserSocket, 'Browser.close', {}, 1500).catch(() => {});
          await Promise.race([browser.closed, delay(3000, undefined, { ref: false })]);
        }
        await stopChild(browser);
      }
      await execution?.catch(() => {});
      stopped = true;
    } finally {
      try {
        if (stopped) await owned.cleanup();
        else console.error(`Testmappen er bevaret, fordi en proces ikke kunne stoppes: ${root}`);
      } finally {
        // A normal interrupt arriving during shutdown must also finish cleanup.
        process.off('SIGINT', interrupt);
        process.off('SIGTERM', terminate);
        signal?.removeEventListener('abort', externalAbort);
      }
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [script, ...args] = process.argv.slice(2).filter((value, index) => !(index === 0 && value === '--'));
  if (!script) {
    console.error('Brug: node scripts/run-browser-test.mjs <test.mjs> [argumenter]');
    process.exitCode = 1;
  } else {
    try { process.exitCode = await runBrowserTest(script, args); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
