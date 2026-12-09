export interface UiTextareaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  rows?: number;
  /** Code and JSON read left to right in both languages. */
  code?: boolean;
}
