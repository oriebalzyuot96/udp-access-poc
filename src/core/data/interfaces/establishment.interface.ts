import type { LicenceStatus } from '../enums/licence-status.enum';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';

export interface Establishment {
  id: string;
  name: LocalText;
  licence: string;
  licenceStatus: LicenceStatus;
  licenceValidUntil: string;
}
