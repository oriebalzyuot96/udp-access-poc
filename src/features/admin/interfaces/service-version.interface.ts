import type { RegistrationResult } from '../enums/registration-result.enum';

/** One registered version of a service's manifest and what changed from the one before (AS-CAT-03). */
export interface ServiceVersion {
  version: string;
  registeredAt: string;
  promotedAt: string | null;
  hash: string;
  added: string[];
  removed: string[];
  result: RegistrationResult;
  /** Roles whose owners must approve the removal (AS-CAT-04). */
  blockedRoles: string[];
}
