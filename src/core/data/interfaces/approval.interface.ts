import type { ApprovalKind } from '../enums/approval-kind.enum';
import type { Sensitivity } from '../enums/sensitivity.enum';
import type { ApprovalStatus } from '../enums/approval-status.enum';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';

export interface Approval {
  id: string;
  kind: ApprovalKind;
  subjectId: string;
  title: LocalText;
  submittedBy: string;
  submittedAt: string;
  risk: Sensitivity;
  status: ApprovalStatus;
  decidedBy: string | null;
  changes: LocalText[];
}
