import type { ApproverKind } from '../enums/approver-kind.enum';
import type { Domain } from '../enums/domain.enum';

/** One step of an approval path. Done when decidedBy is set; the first open step is the current one. */
export interface ApprovalStep {
  id: string;
  approver: ApproverKind;
  /** The domain whose admin or owner acts; null for InfoSec and platform admins. */
  domain: Domain | null;
  decidedBy: string | null;
  decidedAt: string | null;
}
