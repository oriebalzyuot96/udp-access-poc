import type { LocalText } from '../../i18n/interfaces/local-text.interface';

export interface Establishment {
  id: string;
  name: LocalText;
  licence: string;
}
