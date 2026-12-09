import type { Delegation } from '../../../core/data/interfaces/delegation.interface';
import type { Establishment } from '../../../core/data/interfaces/establishment.interface';

/** An establishment the person may act for now, with their role in it. */
export interface LinkedEstablishment {
  delegation: Delegation;
  establishment: Establishment;
}
