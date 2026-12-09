import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** An organization unit, as HR sends it. People's orgUnit text matches name.en. */
export interface BirthrightUnit {
  id: string;
  name: LocalText;
  parentId: string | null;
}
