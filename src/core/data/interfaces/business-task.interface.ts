import type { Domain } from '../enums/domain.enum';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';

export interface BusinessTask {
  id: string;
  domain: Domain;
  name: LocalText;
  requires: string[];
}
