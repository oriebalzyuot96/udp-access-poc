import type { UiChoiceCard } from './ui-choice-card.interface';

export interface UiChoiceCardsProps<T extends string> {
  label: string;
  options: UiChoiceCard<T>[];
  /** null when none is chosen (e.g. a dark surface while the light theme is on). */
  value: T | null;
  onChange: (value: T) => void;
  /** Cards per row from tablet up; phones show two. */
  columns?: 2 | 3 | 4;
}
