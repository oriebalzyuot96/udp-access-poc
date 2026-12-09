export interface UiRadioOption<T extends string> {
  value: T;
  label: string;
  /** A second, muted line under the label. */
  hint?: string;
}
