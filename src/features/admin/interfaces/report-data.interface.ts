import type { ReportDenial } from './report-denial.interface';
import type { ReportLastUse } from './report-last-use.interface';

/** public/data/{en,ar}/reports.json: what the decision log would give the reports. */
export interface ReportData {
  lastUse: ReportLastUse[];
  denials: ReportDenial[];
}
