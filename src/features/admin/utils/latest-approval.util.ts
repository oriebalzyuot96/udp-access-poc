import type { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';

/** The newest approval item of one kind about one subject (the store puts new items first). */
export function latestApproval(approvals: readonly Approval[], kind: ApprovalKind, subjectId: string): Approval | undefined {
  return approvals.find((a) => a.kind === kind && a.subjectId === subjectId);
}
