import type { PolicyConditionGroup } from '../interfaces/policy-condition-group.interface';

/** Every attribute the conditions read (left side and compared-with), in first-use order: the inputs a test needs. */
export function policyUsedAttributes(groups: PolicyConditionGroup[]): string[] {
  const seen = new Set<string>();
  for (const g of groups) {
    for (const c of g.conditions) {
      if (c.attribute) seen.add(c.attribute);
      if (c.valueAttribute) seen.add(c.valueAttribute);
    }
  }
  return [...seen];
}
