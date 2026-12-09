import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';

/** The assignment's status today: a past end date means Ended, whatever the data says. */
export function personAssignmentStatus(assignment: Assignment, today: string): AssignmentStatus {
  if (assignment.end !== null && assignment.end < today) return AssignmentStatus.Ended;
  return assignment.status ?? AssignmentStatus.Active;
}
