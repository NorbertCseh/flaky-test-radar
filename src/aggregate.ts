import type { RunReport } from './report.ts';

export interface TestStats {
  key: string;
  title: string;
  file: string;
  project: string;
  runs: number;
  passed: number;
  flaky: number;
  failed: number;
  skipped: number;
  problemRuns: number;
  problemRate: number;
}

/**
 * Aggregate per-test outcomes across runs. A "problem run" is one where the
 * test was flaky (passed only after a retry) or failed. Results are filtered
 * to tests seen in at least `minRuns` runs and sorted by problem runs, then
 * problem rate, then key.
 */
export function aggregate(runs: RunReport[], minRuns = 2): TestStats[] {
  const byKey = new Map<string, TestStats>();

  for (const run of runs) {
    for (const test of run.tests) {
      let stats = byKey.get(test.key);
      if (!stats) {
        stats = {
          key: test.key,
          title: test.title,
          file: test.file,
          project: test.project,
          runs: 0,
          passed: 0,
          flaky: 0,
          failed: 0,
          skipped: 0,
          problemRuns: 0,
          problemRate: 0,
        };
        byKey.set(test.key, stats);
      }
      stats.runs += 1;
      stats[test.status] += 1;
    }
  }

  return [...byKey.values()]
    .map((stats) => ({
      ...stats,
      problemRuns: stats.flaky + stats.failed,
      problemRate:
        stats.runs === 0 ? 0 : (stats.flaky + stats.failed) / stats.runs,
    }))
    .filter((stats) => stats.runs >= minRuns)
    .sort(
      (a, b) =>
        b.problemRuns - a.problemRuns ||
        b.problemRate - a.problemRate ||
        a.key.localeCompare(b.key),
    );
}
