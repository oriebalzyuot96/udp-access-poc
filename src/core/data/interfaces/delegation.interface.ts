import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { DelegationStatus } from '../enums/delegation-status.enum';

export interface Delegation {
  id: string;
  personId: string;
  establishmentId: string;
  capacity: LocalText;
  /** The platform role the capacity maps to. */
  roleId: string;
  status: DelegationStatus;
  validUntil: string;
  /** The case in the Delegation service (B-17). */
  caseRef?: string;
}
