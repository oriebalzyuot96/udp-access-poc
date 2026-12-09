import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { PolicyStatus } from '../enums/policy-status.enum';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import { latestApproval } from './latest-approval.util';
import { policySubject } from './policy-subject.util';

/**
 * The policy versions as the approvals inbox has decided them (B.5): a version in approval is Published once its item
 * is approved (the version it replaces is Retired), and back to Draft for its maker when changes are requested,
 * it is rejected or withdrawn.
 */
export function policiesWithApprovals(versions: PolicyDefinition[], approvals: readonly Approval[]): PolicyDefinition[] {
  const decided = versions.map((p) => {
    if (p.status !== PolicyStatus.InApproval) return p;
    const item = latestApproval(approvals, ApprovalKind.Policy, policySubject(p));
    if (!item || item.status === ApprovalStatus.Waiting) return p;
    const at = item.history[item.history.length - 1]?.at ?? p.updatedAt;
    return item.status === ApprovalStatus.Approved
      ? { ...p, status: PolicyStatus.Published, updatedAt: at }
      : { ...p, status: PolicyStatus.Draft, updatedAt: at };
  });
  const newlyPublished = decided.filter((p, i) => p.status === PolicyStatus.Published && versions[i]?.status !== PolicyStatus.Published);
  if (!newlyPublished.length) return decided;
  return decided.map((p) =>
    p.status === PolicyStatus.Published && newlyPublished.some((n) => n.id === p.id && n.version > p.version) ? { ...p, status: PolicyStatus.Retired } : p,
  );
}
