import type { TranslationKey } from '../../i18n/types/translation-key.type';
import type { IconName } from '../../../shared/ui';
import type { NavBadge } from '../enums/nav-badge.enum';

export interface RouteNav {
  label: TranslationKey;
  icon: IconName;
  /** Match the path exactly, so /admin is not active on /admin/people. */
  end?: boolean;
  badge?: NavBadge;
}
