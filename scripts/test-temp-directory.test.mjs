import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { access, mkdir, readFile, rename, symlink, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { temporaryDirectory, testDirectory, withTemporaryDirectory } from './test-temp-directory.mjs';

test('standalone fixtures remove nested files on success and failure, preserving neighbours', async t => {
  const neighbour = await testDirectory(t, 'teob-cleanup-neighbour-');
  const sentinel = join(neighbour, 'draft.txt');
  await writeFile(sentinel, 'Bevar kladden');
  for (const fail of [false, true]) {
    let directory;
    const run = () => withTemporaryDirectory('teob-cleanup-fixture-', async path => {
      directory = path;
      await mkdir(join(path, 'cache'));
      await writeFile(join(path, 'cache', 'entry'), 'Disposable');
      if (fail) throw new Error('Deliberate fixture failure');
      return 42;
    });
    if (fail) await assert.rejects(run, /Deliberate fixture failure/);
    else assert.equal(await run(), 42);
    await assert.rejects(access(directory), { code: 'ENOENT' });
    assert.equal(await readFile(sentinel, 'utf8'), 'Bevar kladden');
  }
});

test('real node:test after-hooks remove directories even when fixture setup throws', async t => {
  const report = join(await testDirectory(t, 'teob-cleanup-report-'), 'path.txt');
  const helper = new URL('./test-temp-directory.mjs', import.meta.url).href;
  for (const fail of [false, true]) {
    const code = `import test from 'node:test';
      import {writeFile} from 'node:fs/promises';
      import {testDirectory} from ${JSON.stringify(helper)};
      test('cleanup lifecycle',async t=>{
        const path=await testDirectory(t,'teob-cleanup-child-');
        await writeFile(${JSON.stringify(report)},path);
        await writeFile(path+'/editorial.json','temporary fixture');
        ${fail ? "throw Error('Deliberate setup failure');" : ''}
      });`;
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', timeout: 15000,
      env: { ...process.env, TEMP: dirname(report), TMP: dirname(report), TMPDIR: dirname(report) } });
    assert.ifError(child.error);
    assert.equal(child.status, fail ? 1 : 0, child.stdout + child.stderr);
    if (fail) assert.match(child.stdout, /Deliberate setup failure/);
    await assert.rejects(access(await readFile(report, 'utf8')), { code: 'ENOENT' });
  }
});

test('cleanup refuses a replacement directory and does not remove its contents', async t => {
  const parent = await testDirectory(t, 'teob-cleanup-identity-');
  const owned = await temporaryDirectory('teob-cleanup-owned-');
  t.after(owned.cleanup);
  const moved = join(parent, 'original');
  await rename(owned.directory, moved);
  await mkdir(owned.directory);
  const sentinel = join(owned.directory, 'draft.txt');
  await writeFile(sentinel, 'Keep replacement');
  try {
    await assert.rejects(owned.cleanup, /replaced/);
    assert.equal(await readFile(sentinel, 'utf8'), 'Keep replacement');
  } finally {
    // Restore the directory identity so its registered cleanup can remove it.
    await rename(owned.directory, join(parent, 'replacement'));
    await rename(moved, owned.directory);
  }
  await owned.cleanup();
  await owned.cleanup();
});

test('cleanup refuses junctions and preserves the external target', async t => {
  const owned = await temporaryDirectory('teob-cleanup-linked-');
  t.after(owned.cleanup);
  const outside = await testDirectory(t, 'teob-cleanup-outside-');
  const sentinel = join(outside, 'draft.txt');
  await writeFile(sentinel, 'Keep outside');
  const link = join(owned.directory, 'outside');
  await symlink(outside, link, process.platform === 'win32' ? 'junction' : 'dir');
  try {
    await assert.rejects(owned.cleanup, /Linked entry/);
    assert.equal(await readFile(sentinel, 'utf8'), 'Keep outside');
  } finally { await unlink(link); }
});

test('unsafe prefixes and missing test contexts are rejected before creating fixtures', async () => {
  for (const prefix of ['../', 'teob-../draft-', '/tmp/', '', 'teob-test/']) {
    await assert.rejects(temporaryDirectory(prefix), /Invalid/);
  }
  await assert.rejects(testDirectory(null, 'teob-test-'), /context/);
});

test('project tests use the guarded fixture helper instead of unmanaged temp directories', async () => {
  const { readdir } = await import('node:fs/promises');
  for (const directory of ['../local-editorial/', '../race-admin/', './']) {
    const root = new URL(directory, import.meta.url);
    if (directory !== './' && !existsSync(root)) continue; // Private tools are optional in public checkouts.
    for (const filename of await readdir(root)) {
      if (!/(?:\.test\.mjs|^test-.*\.mjs|\.integration\.mjs|^batch-ui-check\.mjs)$/.test(filename)
        || filename.includes('-hyde-dk') || filename.includes(' - Kopi') || filename === 'test-temp-directory.mjs' || filename === 'test-temp-directory.test.mjs') continue;
      const path = new URL(filename, root);
      assert.doesNotMatch(await readFile(path, 'utf8'), /\b(?:mkdtemp(?:Sync)?|tmpdir)\s*\(/, fileURLToPath(path) + ' must use the fixture helper');
    }
  }
});
