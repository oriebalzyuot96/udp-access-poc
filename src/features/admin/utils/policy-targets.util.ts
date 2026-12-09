import type { Policy } from '../../../core/data/interfaces/policy.interface';

type PolicyLike = Policy & { appliesTo?: string[]; status?: string };

/** The permissions a policy applies to: appliesTo when the policy editor sets it, else its one permission. */
export function policyTargets(policy: Policy): string[] {
  const p = policy as PolicyLike;
  return p.appliesTo?.length ? p.appliesTo : p.permission ? [p.permission] : [];
}

/** A retired policy cannot be attached. */
export function policyAttachable(policy: Policy): boolean {
  return (policy as PolicyLike).status !== 'retired';
}
