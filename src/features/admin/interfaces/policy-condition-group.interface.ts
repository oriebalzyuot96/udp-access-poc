import type { PolicyCondition } from './policy-condition.interface';

/** Conditions joined by AND. Groups are joined by OR. */
export interface PolicyConditionGroup {
  id: string;
  conditions: PolicyCondition[];
}
