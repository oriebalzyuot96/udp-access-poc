import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { RepresentativeRole } from '../enums/representative-role.enum';

export const REPRESENTATIVE_ROLE_LABEL: Record<RepresentativeRole, TranslationKey> = {
  [RepresentativeRole.Agent]: 'reps.role.agent',
  [RepresentativeRole.Administrator]: 'reps.role.administrator',
};

/** The services a grant may be limited to (business tasks of the establishment portal), '' meaning all of them. */
export const REPRESENTATIVE_SERVICES: { value: string; label: TranslationKey }[] = [
  { value: '', label: 'reps.service.all' },
  { value: 'lic.submit-permit', label: 'reps.service.permits' },
  { value: 'ah.view-farm', label: 'reps.service.viewFarm' },
  { value: 'ah.manage-farm', label: 'reps.service.manageFarm' },
];

/** How long a grant lasts. */
export const REPRESENTATIVE_DAYS: number[] = [7, 30, 90, 365];
