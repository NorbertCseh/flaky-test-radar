import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { aggregate } from '../src/aggregate.ts';
import { renderMarkdown } from '../src/markdown.ts';
import { parseReport } from '../src/report.ts';

const fixture = (name: string) =>
  parseReport(
    JSON.parse(
      readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8'),
    ),
  );

const runs = ['run1.json', 'run2.json', 'run3.json'].map(fixture);

test('parses nested suites and inherits the file from the parent suite', () => {
  const keys = fixture('run1.json').tests.map((t) => t.key);
  assert.ok(keys.includes('login.spec.ts :: stable test [chromium]'));
  assert.ok(keys.includes('login.spec.ts :: broken test [firefox]'));
});

test('aggregates outcomes across runs', () => {
  const byTitle = new Map(aggregate(runs).map((s) => [s.title, s]));

  const stable = byTitle.get('stable test')!;
  assert.deepEqual(
    [stable.runs, stable.passed, stable.flaky, stable.failed],
    [3, 3, 0, 0],
  );

  const flaky = byTitle.get('flaky test')!;
  assert.deepEqual(
    [flaky.runs, flaky.passed, flaky.flaky, flaky.failed],
    [3, 2, 1, 0],
  );
  assert.equal(flaky.problemRuns, 1);

  const broken = byTitle.get('broken test')!;
  assert.deepEqual(
    [broken.runs, broken.passed, broken.failed],
    [3, 1, 2],
  );
  assert.equal(broken.problemRuns, 2);
});

test('sorts by problem runs descending', () => {
  assert.deepEqual(
    aggregate(runs).map((s) => s.title),
    ['broken test', 'flaky test', 'stable test'],
  );
});

test('respects minRuns', () => {
  assert.equal(aggregate(runs, 4).length, 0);
  assert.equal(aggregate(runs, 3).length, 3);
});

test('renders a markdown table with problem rate', () => {
  const md = renderMarkdown(aggregate(runs), runs.length);
  assert.match(md, /Analyzed 3 run\(s\) · 3 test\(s\) · 2 needing attention/);
  assert.match(md, /\| broken test \|/);
  assert.match(md, /67%/);
});

test('escapes pipe characters in titles', () => {
  const record = {
    key: 'a :: b|c',
    title: 'b|c',
    file: 'a',
    project: '',
    status: 'failed' as const,
  };
  const md = renderMarkdown(
    aggregate([{ tests: [record] }, { tests: [record] }]),
    2,
  );
  assert.match(md, /b\\\|c/);
});
