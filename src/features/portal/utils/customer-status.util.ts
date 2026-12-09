import { Assurance } from '../../../core/data/enums/assurance.enum';
import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { LEGACY_ACCOUNTS } from '../../../core/http/constants/mock-directory.constants';
import { signInMemory } from '../../sign-in/services/sign-in-memory.service';
import { CustomerStanding } from '../enums/customer-standing.enum';
import type { CustomerStatus } from '../interfaces/customer-status.interface';

/**
 * The customer's standing for this session. After a UAE PASS link the loa follows the method used
 * (FR-LOC-07): the same person is LOCAL with the password and SOP2/3 with UAE PASS.
 */
export function customerStatus(person: Person | null): CustomerStatus | null {
  if (!person || person.population !== UserPopulation.Customer) return null;
  const remembered = signInMemory.sessionOf(person.id);
  const via = remembered?.via ?? person.provider;
  const loa = remembered?.loa ?? person.assurance;
  const app = LEGACY_ACCOUNTS.find((a) => a.personId === person.id)?.app ?? null;
  if (via === IdentityProvider.LocalAccount) {
    return { standing: signInMemory.linkOf(person.id) ? CustomerStanding.LocalLinked : CustomerStanding.Local, app, loa: Assurance.Local };
  }
  return { standing: loa === Assurance.Sop1 ? CustomerStanding.Basic : CustomerStanding.Verified, app, loa };
}
