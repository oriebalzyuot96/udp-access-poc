import type { UiInputType } from '../enums/ui-input-type.enum';

export interface UiInputProps {
  label: string;
  /** Example text shown while the field is empty; never a replacement for the label. */
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  readOnly?: boolean;
  /** For a field whose language differs from the page, e.g. the English name on an Arabic page. */
  lang?: string;
  dir?: 'ltr' | 'rtl';
  required?: boolean;
  type?: UiInputType;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  autoFocus?: boolean;
  maxLength?: number;
}
