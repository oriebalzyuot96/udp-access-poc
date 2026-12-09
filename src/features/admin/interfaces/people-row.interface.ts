import type { Domain } from '../../../core/data/enums/domain.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import type { Person } from '../../../core/data/interfaces/person.interface';
import type { PeopleAccessStatus } from '../enums/people-access-status.enum';

/** One staff member as the directory shows them to the signed-in admin (only the admin's domains count). */
export interface PeopleRow {
  person: Person;
  /** The assignments in the admin's domains. */
  assignments: Assignment[];
  /** Assignments in domains the admin does not see (AC-UM-18: counted, never shown). */
  hiddenCount: number;
  status: PeopleAccessStatus;
  /** The person's home domain and the domains of the roles shown. */
  domains: Domain[];
}
