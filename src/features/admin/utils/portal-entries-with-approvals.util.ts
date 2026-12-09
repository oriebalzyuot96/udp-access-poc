import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import type { PortalGroupEntry } from '../interfaces/portal-group-entry.interface';
import { latestApproval } from './latest-approval.util';
import { portalEntrySubject } from './portal-entry-subject.util';

/**
 * The entries as the approvals inbox has decided them: a pending external entry joins the group once InfoSec
 * approves its item, and leaves it when the item is rejected, sent back or withdrawn.
 */
export function portalEntriesWithApprovals(entries: PortalGroupEntry[], approvals: readonly Approval[]): PortalGroupEntry[] {
  return entries.flatMap((e) => {
    if (!e.pending) return [e];
    const item = latestApproval(approvals, ApprovalKind.PortalGroup, portalEntrySubject(e.portal, e.permission));
    if (!item || item.status === ApprovalStatus.Waiting) return [e];
    return item.status === ApprovalStatus.Approved ? [{ ...e, pending: false }] : [];
  });
}
