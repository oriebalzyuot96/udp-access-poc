import type { Policy } from '../../data/interfaces/policy.interface';

/**
 * The policies that decide a permission: only published versions (policies.json also holds drafts, versions in
 * approval and retired ones). A policy without a status is an older entry and counts as published.
 */
export function publishedPoliciesFor(policies: Policy[], permissionKey: string): Policy[] {
  return policies.filter((p) => {
    const status = (p as Policy & { status?: string }).status;
    return p.permission === permissionKey && (!status || status === 'published');
  });
}
