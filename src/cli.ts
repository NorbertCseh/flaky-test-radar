#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { aggregate } from './aggregate.ts';
import { renderMarkdown } from './markdown.ts';
import { parseReport } from './report.ts';

interface CliOptions {
  dir: string;
  out?: string;
  minRuns: number;
}

function parseArgs(argv: string[]): CliOptions {
  const args = [...argv];
  const dir = args.shift();
  if (!dir || dir.startsWith('--')) {
    throw new Error(
      'Usage: flaky-test-radar <reports-dir> [--out file.md] [--min-runs N]',
    );
  }
  let out: string | undefined;
  let minRuns = 2;
  while (args.length > 0) {
    const flag = args.shift();
    const value = args.shift();
    if (flag === '--out' && value) out = value;
    else if (flag === '--min-runs' && value) minRuns = Number(value);
    else throw new Error(`Unknown or incomplete flag: ${flag}`);
  }
  if (!Number.isInteger(minRuns) || minRuns < 1) {
    throw new Error('--min-runs must be a positive integer');
  }
  return { dir, out, minRuns };
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const files = readdirSync(options.dir)
    .filter((name) => name.endsWith('.json'))
    .sort();
  if (files.length === 0) {
    throw new Error(`No .json report files found in ${options.dir}`);
  }
  const runs = files.map((name) =>
    parseReport(JSON.parse(readFileSync(join(options.dir, name), 'utf8'))),
  );
  const stats = aggregate(runs, options.minRuns);
  const markdown = renderMarkdown(stats, runs.length);
  if (options.out) {
    writeFileSync(options.out, markdown + '\n');
    console.log(`Wrote ${options.out}`);
  } else {
    console.log(markdown);
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
