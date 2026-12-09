import { Domain } from '../../../core/data/enums/domain.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** The short domain name a template role's name starts with, in both languages (role names are stored in both). */
export const ROLE_DOMAIN_SHORT: Record<Domain, LocalText> = {
  [Domain.AnimalHealth]: { en: 'AH', ar: 'صحة الحيوان' },
  [Domain.Licensing]: { en: 'Licensing', ar: 'الترخيص' },
  [Domain.Inspection]: { en: 'Inspection', ar: 'التفتيش' },
  [Domain.FoodSafety]: { en: 'Food Safety', ar: 'سلامة الغذاء' },
  [Domain.Platform]: { en: 'Platform', ar: 'المنصّة' },
};
