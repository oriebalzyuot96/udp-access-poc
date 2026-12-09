import type { UiInputType } from '../enums/ui-input-type.enum';

export interface UiInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  readOnly?: boolean;
  /** For a field whose language differs from the page, e.g. the English name on an Arabic page. */
  lang?: string;
  dir?: 'ltr' | 'rtl';
  required?: boolean;
  /** Password fields get a show/hide button. */
  type?: UiInputType;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  /** Labels the password show/hide button; needed when type is Password. */
  revealLabel?: { show: string; hide: string };
  autoFocus?: boolean;
  maxLength?: number;
}
