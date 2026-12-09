import type { PolicyOutcome } from '../enums/policy-outcome.enum';

/** What Run tests found for one test case. */
export interface PolicyTestResult {
  actual: PolicyOutcome;
  pass: boolean;
}
