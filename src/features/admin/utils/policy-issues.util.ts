import { POLICY_ATTRIBUTES } from '../constants/policy-attributes.constants';
import { PolicyOperator } from '../enums/policy-operator.enum';
import { PolicyOutcome } from '../enums/policy-outcome.enum';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import type { PolicyIssue } from '../interfaces/policy-issue.interface';
import type { PolicyTestResult } from '../interfaces/policy-test-result.interface';
import { policyIsListPermission } from './policy-is-list-permission.util';

/**
 * What stops a policy from being submitted (B.4, B.6.14). With forSubmit false only the checks needed to save a draft
 * run; with true the tests must also exist (one allow, one deny) and have all passed on the current conditions.
 */
export function policyIssues(policy: PolicyDefinition, results: Record<string, PolicyTestResult> | null, forSubmit: boolean): PolicyIssue[] {
  const issues: PolicyIssue[] = [];
  if (!policy.name.en.trim() || !policy.name.ar.trim()) issues.push({ key: 'policy.issue.name' });
  if (!forSubmit) return issues;

  if (!policy.appliesTo.length) issues.push({ key: 'policy.issue.appliesTo' });
  const rows = policy.groups.flatMap((g) => g.conditions);
  if (!rows.length) issues.push({ key: 'policy.issue.noConditions' });
  const registered = new Map(POLICY_ATTRIBUTES.map((a) => [a.key, a]));
  const listOnly = policy.appliesTo.some(policyIsListPermission);
  rows.forEach((c, i) => {
    const row = i + 1;
    if (!registered.has(c.attribute) || (c.valueAttribute && !registered.has(c.valueAttribute))) issues.push({ key: 'policy.issue.unregistered', params: { row } });
    else if (c.operator !== PolicyOperator.Exists && !c.valueAttribute && !c.value.trim()) issues.push({ key: 'policy.issue.noValue', params: { row } });
    else if (c.operator === PolicyOperator.WithinDays && !c.valueAttribute && !/^\d+$/.test(c.value.trim())) issues.push({ key: 'policy.issue.days', params: { row } });
    if (listOnly && [c.attribute, c.valueAttribute].some((k) => k && registered.get(k)?.filterable === false)) {
      issues.push({ key: 'policy.issue.notFilterable', params: { row } });
    }
  });
  if (!policy.message.en.trim() || !policy.message.ar.trim()) issues.push({ key: 'policy.issue.message' });

  const allow = policy.tests.some((x) => x.expected === PolicyOutcome.Allow);
  const deny = policy.tests.some((x) => x.expected === PolicyOutcome.Deny);
  if (!allow || !deny) issues.push({ key: 'policy.issue.tests' });
  else if (!results || policy.tests.some((x) => !results[x.id])) issues.push({ key: 'policy.issue.notRun' });
  else if (policy.tests.some((x) => !results[x.id]?.pass)) issues.push({ key: 'policy.issue.failing' });
  return issues;
}
