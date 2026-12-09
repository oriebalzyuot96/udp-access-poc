import { PublicUserType } from '../../../core/authz/enums/public-user-type.enum';
import { CustomerType } from '../../../core/data/enums/customer-type.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { CustomerStanding } from '../enums/customer-standing.enum';
import type { CustomerStatus } from '../interfaces/customer-status.interface';

/** The public user type for this sign-in: from how they signed in and their verified profile (FR-CU-03). */
export function publicUserType(person: Person, status: CustomerStatus): PublicUserType {
  if (status.standing === CustomerStanding.Local || status.standing === CustomerStanding.LocalLinked) return PublicUserType.AppUser;
  if (status.standing === CustomerStanding.Basic) return PublicUserType.Basic;
  if (person.customerType === CustomerType.Citizen) return PublicUserType.Citizen;
  if (person.customerType === CustomerType.Visitor) return PublicUserType.Visitor;
  return PublicUserType.Resident;
}
