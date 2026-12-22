import type { TestStats } from './aggregate.ts';

const escape = (value: string): string => value.replaceAll('|', '\\|');
const pct = (value: number): string => `${Math.round(value * 100)}%`;

export function renderMarkdown(stats: TestStats[], runCount: number): string {
  const flagged = stats.filter((s) => s.problemRuns > 0);
  const lines: string[] = [
    '# Flaky test radar',
    '',
    `Analyzed ${runCount} run(s) · ${stats.length} test(s) · ${flagged.length} needing attention`,
    '',
  ];

  if (stats.length === 0) {
    lines.push('No tests met the minimum run threshold.');
    return lines.join('\n');
  }

  lines.push(
    '| Test | File | Project | Runs | Passed | Flaky | Failed | Skipped | Problem rate |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  );
  for (const s of stats) {
    lines.push(
      `| ${escape(s.title)} | ${escape(s.file)} | ${escape(s.project)} | ${s.runs} | ${s.passed} | ${s.flaky} | ${s.failed} | ${s.skipped} | ${pct(s.problemRate)} |`,
    );
  }
  return lines.join('\n');
}
