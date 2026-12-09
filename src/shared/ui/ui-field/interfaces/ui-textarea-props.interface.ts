export interface UiTextareaProps {
  label: string;
  /** Example text shown while the field is empty; never a replacement for the label. */
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  rows?: number;
  /** Code and JSON read left to right in both languages. */
  code?: boolean;
}
