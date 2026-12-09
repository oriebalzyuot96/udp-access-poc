import type { Delegation } from '../../../core/data/interfaces/delegation.interface';

/** An active delegation as received from the Delegation service, with its case reference there (AS-DLG-01). */
export interface DelegationCase extends Delegation {
  caseRef?: string;
}
