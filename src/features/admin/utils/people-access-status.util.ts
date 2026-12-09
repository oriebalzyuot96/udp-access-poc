import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';
import { personAssignmentStatus } from './person-assignment-status.util';
import { personIsExpiring } from './person-is-expiring.util';

/**
 * B-03 status from the person's assignments, the one that needs follow-up first: nothing active or suspended → No access;
 * any suspended → Suspended; any active near its end → Expiring; otherwise Active.
 */
export function peopleAccessStatus(assignments: Assignment[], today: string): PeopleAccessStatus {
  const statuses = assignments.map((a) => personAssignmentStatus(a, today));
  if (statuses.includes(AssignmentStatus.Suspended)) return PeopleAccessStatus.Suspended;
  if (!statuses.includes(AssignmentStatus.Active)) return PeopleAccessStatus.NoAccess;
  return assignments.some((a) => personIsExpiring(a, today)) ? PeopleAccessStatus.Expiring : PeopleAccessStatus.Active;
}
