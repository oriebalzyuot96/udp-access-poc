import type { Scope } from './scope.interface';
import type { AssignmentSource } from '../enums/assignment-source.enum';
import type { AssignmentStatus } from '../enums/assignment-status.enum';
import type { SuspendReason } from '../enums/suspend-reason.enum';

export interface Assignment {
  id: string;
  personId: string;
  roleId: string;
  scope: Scope;
  source: AssignmentSource;
  start: string;
  end: string | null;
  /** Who approved it (in Saviynt, or in the interim model); missing for a birthright rule (AS-AC-12). */
  approvedBy?: string;
  /** The version of the role the assignment points to. */
  roleVersion?: number;
  /** FRS-UDP-UM 10.1. Missing means active. */
  status?: AssignmentStatus;
  /** Last allowed decision under this assignment, from the decisions report (AS-SAV-02). */
  lastUsed?: string | null;
  /** Set when the status is suspended. */
  suspendedReason?: SuspendReason;
  /** The nightly check that suspended it. */
  checkedAt?: string;
}
