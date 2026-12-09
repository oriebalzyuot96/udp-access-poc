import type { Sensitivity } from '../../../core/data/enums/sensitivity.enum';

/** One row of "Who can do what", whatever it is grouped by (AS-RPT-01). */
export interface ReportWhoRow {
  id: string;
  label: string;
  /** Drill-down to the person or role; null when there is no page for it. */
  link: string | null;
  /** Designation and unit, the permission key, or the role version. */
  detail: string;
  domains: string[];
  people: { id: string; name: string }[];
  roles: { id: string; name: string }[];
  permissions: string[];
  sensitivity: Sensitivity | null;
}
