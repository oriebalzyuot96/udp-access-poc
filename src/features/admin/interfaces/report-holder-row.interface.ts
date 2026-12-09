import type { Assignment } from '../../../core/data/interfaces/assignment.interface';

/** One holder of a permission in the auditor’s report: who, through which role, where, approved by whom (AS-AC-12). */
export interface ReportHolderRow {
  id: string;
  assignment: Assignment;
  person: string;
  role: string;
}
