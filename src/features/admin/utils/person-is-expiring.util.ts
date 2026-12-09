import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import { PEOPLE_EXPIRING_DAYS } from '../constants/people-expiring-days.constants';
import { personAssignmentStatus } from './person-assignment-status.util';

/** An active assignment whose end date is near (FRS-UDP-UM 10.1: an indicator, not a status). */
export function personIsExpiring(assignment: Assignment, today: string): boolean {
  if (assignment.end === null || personAssignmentStatus(assignment, today) !== AssignmentStatus.Active) return false;
  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + PEOPLE_EXPIRING_DAYS);
  return assignment.end <= limit.toISOString().slice(0, 10);
}
