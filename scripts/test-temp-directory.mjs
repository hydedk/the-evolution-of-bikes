import { lstat, mkdtemp, readdir, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

// Only a directory created by this invocation can be removed. Never sweep Temp
// by prefix: older test folders may contain work that has not been reviewed.
export async function temporaryDirectory(prefix) {
  if (!/^(?:eob|teob)-[a-z0-9-]+-$/i.test(prefix)) throw new Error('Invalid test-directory prefix');
  const parent = await realpath(tmpdir());
  const directory = await mkdtemp(join(parent, prefix));
  const original = await lstat(directory, { bigint: true });

  async function cleanup() {
    if (dirname(directory) !== parent || !basename(directory).startsWith(prefix)) throw new Error('Unsafe test-directory path');
    let current;
    try { current = await lstat(directory, { bigint: true }); }
    catch (error) { if (error.code === 'ENOENT') return; throw error; }
    if (current.isSymbolicLink() || !current.isDirectory() || current.dev !== original.dev || current.ino !== original.ino
      || await realpath(directory) !== directory) throw new Error('Test directory was replaced; refusing cleanup');

    const pending = [directory];
    while (pending.length) {
      const folder = pending.pop();
      for (const entry of await readdir(folder, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) throw new Error('Linked entry in test directory; refusing cleanup');
        if (entry.isDirectory()) pending.push(join(folder, entry.name));
      }
    }
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }

  return Object.freeze({ directory, cleanup });
}

export async function testDirectory(context, prefix) {
  if (typeof context?.after !== 'function') throw new Error('A test context is required');
  const owned = await temporaryDirectory(prefix);
  try { context.after(owned.cleanup); }
  catch (error) { await owned.cleanup(); throw error; }
  return owned.directory;
}

export async function withTemporaryDirectory(prefix, run) {
  const owned = await temporaryDirectory(prefix);
  try { return await run(owned.directory); }
  finally { await owned.cleanup(); }
}
