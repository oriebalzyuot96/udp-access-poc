import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { Domain } from '../enums/domain.enum';
import type { Sensitivity } from '../enums/sensitivity.enum';
import type { ApprovalCheck } from './approval-check.interface';

/** What the role builder works out before it submits a role (risk, InfoSec, the domains whose owners approve). */
export interface RoleSubmitOptions {
  risk: Sensitivity;
  /** A high-sensitivity permission with scope Everywhere (AS-ROL-04). Platform roles always add InfoSec. */
  infoSec: boolean;
  /** Platform roles: the domains whose permissions they hold; each owner approves (AS-ROL-09). */
  ownerDomains: Domain[];
  checks?: ApprovalCheck[];
  peopleAffected?: number | null;
  changes?: LocalText[];
}
