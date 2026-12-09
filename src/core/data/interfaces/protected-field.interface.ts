import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { FieldClass } from '../enums/field-class.enum';

export interface ProtectedField {
  name: string;
  label: LocalText;
  fieldClass: FieldClass;
  /** The field permission that reveals it. */
  permission: string;
}
