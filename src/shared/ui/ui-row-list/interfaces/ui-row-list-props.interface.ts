import type { UiRow } from './ui-row.interface';

export interface UiRowListProps {
  rows: UiRow[];
  live?: boolean;
  label?: string;
}
