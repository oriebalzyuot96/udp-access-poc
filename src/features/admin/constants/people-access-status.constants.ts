import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';

/** Label and tone of each access status in the directory and on the person page. */
export const PEOPLE_ACCESS_STATUS: Record<PeopleAccessStatus, { label: TranslationKey; tone: UiTone }> = {
  [PeopleAccessStatus.NoAccess]: { label: 'people.status.noAccess', tone: UiTone.Neutral },
  [PeopleAccessStatus.Active]: { label: 'people.status.active', tone: UiTone.Success },
  [PeopleAccessStatus.Expiring]: { label: 'people.status.expiring', tone: UiTone.Warning },
  [PeopleAccessStatus.Suspended]: { label: 'people.status.suspended', tone: UiTone.Danger },
};
