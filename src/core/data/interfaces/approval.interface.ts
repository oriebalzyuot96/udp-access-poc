import type { ApprovalKind } from '../enums/approval-kind.enum';
import type { Sensitivity } from '../enums/sensitivity.enum';
import type { ApprovalStatus } from '../enums/approval-status.enum';
import type { Domain } from '../enums/domain.enum';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { ApprovalStep } from './approval-step.interface';
import type { ApprovalDiffLine } from './approval-diff-line.interface';
import type { ApprovalCheck } from './approval-check.interface';
import type { ApprovalEvent } from './approval-event.interface';
import type { RoleSnapshot } from './role-snapshot.interface';

/** One item in the approvals inbox (B.5, B.6.7, B.6.8). */
export interface Approval {
  id: string;
  kind: ApprovalKind;
  /** The role, policy, rule, person or task the item is about. */
  subjectId: string;
  title: LocalText;
  domain: Domain;
  /** A person id, or a system maker such as "pipeline" (release pipeline). */
  submittedBy: string;
  submittedAt: string;
  risk: Sensitivity;
  status: ApprovalStatus;
  /** Who made the final decision (last approver, or the person who rejected or asked for changes). */
  decidedBy: string | null;
  /** Short summary lines. */
  changes: LocalText[];
  steps: ApprovalStep[];
  /** What changes against the published version. Role items compute it from the snapshot instead. */
  diff: ApprovalDiffLine[];
  checks: ApprovalCheck[];
  /** How many people gain or lose access; null when not known. */
  peopleAffected: number | null;
  /** What happens on publish; null uses the default text of the kind. */
  summary: LocalText | null;
  history: ApprovalEvent[];
  /** Role items only. */
  snapshot?: RoleSnapshot;
}
