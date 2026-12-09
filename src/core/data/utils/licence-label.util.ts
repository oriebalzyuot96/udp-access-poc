import type { TranslationKey } from '../../i18n/types/translation-key.type';
import { LicenceStatus } from '../enums/licence-status.enum';
import type { Establishment } from '../interfaces/establishment.interface';

/** Whether the establishment may still act (submit, change); an invalid licence leaves it read-only (FR-CID-03). */
export function licenceValid(est: Establishment, today: string): boolean {
  return est.licenceStatus === LicenceStatus.Valid && est.licenceValidUntil >= today;
}

/** The text key that tells the licence state. */
export function licenceKey(est: Establishment, today: string): TranslationKey {
  if (est.licenceStatus === LicenceStatus.Cancelled) return 'licence.cancelled';
  return licenceValid(est, today) ? 'licence.valid' : 'licence.expired';
}
