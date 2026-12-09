import type { IconName, UiTone } from '../../../shared/ui';

/** One value in a home dashboard chart: a bar, a column or a segment. */
export interface DashDatum {
  id: string;
  label: string;
  value: number;
  /** A page that lists what this value counts. */
  to?: string;
  /** Status segments only: the status tone and its icon, so colour never carries the meaning alone. */
  tone?: UiTone;
  icon?: IconName;
}
