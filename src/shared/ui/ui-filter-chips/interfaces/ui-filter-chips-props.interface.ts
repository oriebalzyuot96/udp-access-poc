export interface UiFilterChipOption {
  value: string;
  label: string;
}

export interface UiFilterChipsProps {
  /** The group's name: shown above the chips. */
  label: string;
  options: UiFilterChipOption[];
  selected: ReadonlySet<string>;
  onToggle: (value: string) => void;
}
