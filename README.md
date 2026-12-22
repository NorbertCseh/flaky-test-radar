# flaky-test-radar

Rank your test suite by flakiness across CI runs. Point it at a directory of
[Playwright JSON reports](https://playwright.dev/docs/test-reporters#json)
(one per run) and get a markdown table of your most problematic tests.

Zero runtime dependencies · Node.js >= 24 (runs TypeScript natively) · MIT

## Usage

```sh
# Produce one report per CI run:
npx playwright test --reporter=json > report.json

# Collect several runs into a directory, then:
node src/cli.ts ./reports
node src/cli.ts ./reports --out flaky-report.md --min-runs 3
```

When installed as a package, the `flaky-test-radar` bin is available.

## Output

```markdown
# Flaky test radar

Analyzed 3 run(s) · 3 test(s) · 2 needing attention

| Test | File | Project | Runs | Passed | Flaky | Failed | Skipped | Problem rate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| broken test | login.spec.ts | firefox | 3 | 1 | 0 | 2 | 0 | 67% |
| flaky test | login.spec.ts | chromium | 3 | 2 | 1 | 0 | 0 | 33% |
| stable test | login.spec.ts | chromium | 3 | 3 | 0 | 0 | 0 | 0% |
```

A test's **problem rate** is the share of runs where it was flaky (passed only
after a retry) or failed. Tests are sorted by problem runs, then problem rate.
Tests seen in fewer than `--min-runs` runs (default: 2) are excluded.

## Development

```sh
npm install
npm test          # node:test — runs TypeScript natively on Node >= 24
npm run typecheck # tsc --noEmit
```

## Roadmap

- JUnit XML input
- CI gating flag (exit non-zero above a problem-rate threshold)
- Trend output (is a test getting better or worse over time?)
