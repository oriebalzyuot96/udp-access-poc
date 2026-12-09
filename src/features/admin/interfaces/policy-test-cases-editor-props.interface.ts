import type { PolicyTestCase } from './policy-test-case.interface';
import type { PolicyTestResult } from './policy-test-result.interface';

export interface PolicyTestCasesEditorProps {
  tests: PolicyTestCase[];
  /** The attributes the conditions read: one input each. */
  attributes: string[];
  results: Record<string, PolicyTestResult> | null;
  /** Without it the tests are shown read-only (they can still be run). */
  onChange?: (tests: PolicyTestCase[]) => void;
  onRun: () => void;
}
