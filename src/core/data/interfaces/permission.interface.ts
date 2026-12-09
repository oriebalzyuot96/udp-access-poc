import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { Sensitivity } from '../enums/sensitivity.enum';
import type { Exposure } from '../enums/exposure.enum';

export interface Permission {
  /** `domain:resource:action` */
  key: string;
  resource: string;
  action: string;
  name: LocalText;
  sensitivity: Sensitivity;
  exposure: Exposure[];
}
