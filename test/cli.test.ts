import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';

const root = join(import.meta.dirname, '..');
const cli = join(root, 'src', 'cli.ts');

test('CLI prints a markdown report for a directory of runs', () => {
  const out = execFileSync(
    process.execPath,
    [cli, join(root, 'test', 'fixtures')],
    { encoding: 'utf8' },
  );
  assert.match(out, /# Flaky test radar/);
  assert.match(out, /broken test/);
  assert.match(out, /Analyzed 3 run\(s\)/);
});

test('CLI exits non-zero for a missing directory', () => {
  assert.throws(() =>
    execFileSync(process.execPath, [cli, join(root, 'does-not-exist')], {
      encoding: 'utf8',
      stdio: 'pipe',
    }),
  );
});

test('CLI rejects invalid flags', () => {
  assert.throws(() =>
    execFileSync(
      process.execPath,
      [cli, join(root, 'test', 'fixtures'), '--min-runs', 'abc'],
      { encoding: 'utf8', stdio: 'pipe' },
    ),
  );
});
