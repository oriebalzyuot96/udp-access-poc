import type { PolicyOperator } from '../enums/policy-operator.enum';

/** One row: attribute, operator, then a value or another attribute. */
export interface PolicyCondition {
  id: string;
  attribute: string;
  operator: PolicyOperator;
  /** The value to compare with, when valueAttribute is null. Lists are comma-separated; within days is a number. */
  value: string;
  /** Compare with this attribute instead of a value. */
  valueAttribute: string | null;
}
