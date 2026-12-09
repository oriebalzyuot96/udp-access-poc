export interface UiDateFieldProps {
  label: string;
  /** yyyy-mm-dd, or '' for no date. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  showLabel?: boolean;
}
