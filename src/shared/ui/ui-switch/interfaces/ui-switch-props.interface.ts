export interface UiSwitchOption<T extends string> {
  value: T;
  label: string;
}

export interface UiSwitchProps<T extends string> {
  /** Names the switch for screen readers. */
  label: string;
  options: UiSwitchOption<T>[];
  value: T;
  onChange: (value: T) => void;
}
