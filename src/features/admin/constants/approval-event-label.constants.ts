import { ApprovalEventKind } from '../../../core/data/enums/approval-event-kind.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

export const APPROVAL_EVENT_LABEL: Record<ApprovalEventKind, TranslationKey> = {
  [ApprovalEventKind.Submitted]: 'approval.event.submitted',
  [ApprovalEventKind.Approved]: 'approval.event.approved',
  [ApprovalEventKind.ChangesRequested]: 'approval.event.changes-requested',
  [ApprovalEventKind.Rejected]: 'approval.event.rejected',
  [ApprovalEventKind.Withdrawn]: 'approval.event.withdrawn',
  [ApprovalEventKind.Published]: 'approval.event.published',
};
