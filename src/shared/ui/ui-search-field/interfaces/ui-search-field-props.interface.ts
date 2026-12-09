export interface UiSearchFieldProps {
  /** Names the field for screen readers (there is no visible label). */
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  clearLabel: string;
}
