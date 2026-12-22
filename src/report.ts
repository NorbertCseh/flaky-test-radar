export type TestStatus = 'passed' | 'failed' | 'flaky' | 'skipped';

export interface TestRecord {
  key: string;
  title: string;
  file: string;
  project: string;
  status: TestStatus;
}

export interface RunReport {
  tests: TestRecord[];
}

interface PwTest {
  status: string;
  projectName?: string;
}

interface PwSpec {
  title: string;
  tests?: PwTest[];
}

interface PwSuite {
  title: string;
  file?: string;
  specs?: PwSpec[];
  suites?: PwSuite[];
}

interface PwReport {
  suites?: PwSuite[];
}

const STATUS_MAP: Record<string, TestStatus> = {
  expected: 'passed',
  unexpected: 'failed',
  flaky: 'flaky',
  skipped: 'skipped',
};

/** Parse one Playwright JSON report (one CI run) into flat test records. */
export function parseReport(report: PwReport): RunReport {
  const tests: TestRecord[] = [];

  const walkSuite = (suite: PwSuite, file: string): void => {
    const currentFile = suite.file ?? file;
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        const project = test.projectName ?? '';
        tests.push({
          key: `${currentFile} :: ${spec.title}${project ? ` [${project}]` : ''}`,
          title: spec.title,
          file: currentFile,
          project,
          status: STATUS_MAP[test.status] ?? 'failed',
        });
      }
    }
    for (const child of suite.suites ?? []) {
      walkSuite(child, currentFile);
    }
  };

  for (const suite of report.suites ?? []) {
    walkSuite(suite, suite.file ?? suite.title);
  }
  return { tests };
}
