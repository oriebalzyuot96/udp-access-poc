import { Region } from '../../../core/data/enums/region.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** Region names in both languages, for the bilingual approval item the interim form creates. */
export const INTERIM_REGION_TEXT: Record<Region, LocalText> = {
  [Region.AbuDhabi]: { en: 'Abu Dhabi', ar: 'أبوظبي' },
  [Region.AlAin]: { en: 'Al Ain', ar: 'العين' },
  [Region.AlDhafra]: { en: 'Al Dhafra', ar: 'الظفرة' },
};
