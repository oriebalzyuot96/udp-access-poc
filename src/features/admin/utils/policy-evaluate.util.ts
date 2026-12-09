import { PolicyEffect } from '../enums/policy-effect.enum';
import { PolicyOperator } from '../enums/policy-operator.enum';
import { PolicyOutcome } from '../enums/policy-outcome.enum';
import type { PolicyCondition } from '../interfaces/policy-condition.interface';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';

const DAY_MS = 86_400_000;

/**
 * Decides one set of test inputs in the browser, as the Auth SDK would in-process (B.4): conditions in a group are
 * joined by AND, groups by OR. "Allow only when" allows only if some group holds; "Deny when" denies if one holds.
 * A missing input counts as empty, so a condition on it does not hold.
 */
export function evaluatePolicy(policy: Pick<PolicyDefinition, 'effect' | 'groups'>, inputs: Record<string, string>): PolicyOutcome {
  const read = (key: string): string => (inputs[key] ?? '').trim();
  const list = (text: string): string[] => text.split(',').map((x) => x.trim()).filter(Boolean);
  const time = (text: string): number => (/^\d{4}-\d{2}-\d{2}/.test(text) ? Date.parse(text.slice(0, 10)) : Number.NaN);

  const holds = (c: PolicyCondition): boolean => {
    const left = read(c.attribute);
    const right = c.valueAttribute ? read(c.valueAttribute) : c.value.trim();
    switch (c.operator) {
      case PolicyOperator.Exists:
        return left !== '';
      case PolicyOperator.Equals:
        return left !== '' && left === right;
      case PolicyOperator.IsNot:
        return left !== '' && left !== right;
      case PolicyOperator.IsIn:
        return left !== '' && list(right).includes(left);
      case PolicyOperator.IsNotIn:
        return left !== '' && !list(right).includes(left);
      case PolicyOperator.Before:
      case PolicyOperator.After: {
        const a = time(left);
        const b = time(right);
        if (Number.isNaN(a) || Number.isNaN(b)) return false;
        return c.operator === PolicyOperator.Before ? a < b : a > b;
      }
      case PolicyOperator.WithinDays: {
        // Within N days of context.now (the request time), or of today when no test gives it.
        const a = time(left);
        const days = Number(right);
        const now = time(read('context.now')) || Date.parse(new Date().toISOString().slice(0, 10));
        if (Number.isNaN(a) || !Number.isFinite(days)) return false;
        return Math.abs(now - a) <= days * DAY_MS;
      }
      default:
        return false;
    }
  };

  const groups = policy.groups.filter((g) => g.conditions.length > 0);
  const matched = groups.some((g) => g.conditions.every(holds));
  if (policy.effect === PolicyEffect.DenyWhen) return matched ? PolicyOutcome.Deny : PolicyOutcome.Allow;
  return matched ? PolicyOutcome.Allow : PolicyOutcome.Deny;
}
