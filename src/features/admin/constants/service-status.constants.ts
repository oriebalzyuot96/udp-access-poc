import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { ServiceStatus } from '../enums/service-status.enum';

export const SERVICE_STATUS: Record<ServiceStatus, { label: TranslationKey; tone: UiTone }> = {
  [ServiceStatus.InSync]: { label: 'services.status.inSync', tone: UiTone.Success },
  [ServiceStatus.Blocked]: { label: 'services.status.blocked', tone: UiTone.Danger },
  [ServiceStatus.NotPromoted]: { label: 'services.status.notPromoted', tone: UiTone.Warning },
};
