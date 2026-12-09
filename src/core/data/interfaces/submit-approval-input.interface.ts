import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { ApprovalKind } from '../enums/approval-kind.enum';
import type { Domain } from '../enums/domain.enum';
import type { Sensitivity } from '../enums/sensitivity.enum';
import type { ApprovalCheck } from './approval-check.interface';
import type { ApprovalDiffLine } from './approval-diff-line.interface';
import type { ApprovalStep } from './approval-step.interface';

/** What a page gives to submitApproval(). The path (approvers) follows B.5 from kind, domain, risk and the flags. */
export interface SubmitApprovalInput {
  kind: ApprovalKind;
  subjectId: string;
  title: LocalText;
  /** The domain the item belongs to; Domain.Platform for platform items. */
  domain: Domain;
  risk: Sensitivity;
  changes?: LocalText[];
  diff?: ApprovalDiffLine[];
  checks?: ApprovalCheck[];
  peopleAffected?: number | null;
  /** What happens on publish; omit for the default text of the kind. */
  summary?: LocalText | null;
  /** Add an InfoSec step (high-sensitivity permission with scope Everywhere, external portal entry, high-risk birthright...). */
  infoSec?: boolean;
  /** Several domains whose owners must each approve (platform roles, aggregated operations, task changes). */
  ownerDomains?: Domain[];
  /** Override the path completely. decidedBy / decidedAt are cleared. */
  steps?: Pick<ApprovalStep, 'approver' | 'domain'>[];
  /** Maker: a person id, or "pipeline" for the release pipeline. Defaults to the signed-in person. */
  submittedBy?: string;
}
