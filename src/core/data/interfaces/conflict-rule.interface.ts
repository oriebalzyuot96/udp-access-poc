import type { LocalText } from '../../i18n/interfaces/local-text.interface';

export interface ConflictRule {
  id: string;
  name: LocalText;
  first: string;
  second: string;
  message: LocalText;
}
