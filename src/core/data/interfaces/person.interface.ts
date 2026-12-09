import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { UserPopulation } from '../enums/user-population.enum';
import type { IdentityProvider } from '../enums/identity-provider.enum';
import type { Assurance } from '../enums/assurance.enum';
import type { Region } from '../enums/region.enum';
import type { CustomerType } from '../enums/customer-type.enum';

export interface Person {
  id: string;
  name: LocalText;
  population: UserPopulation;
  provider: IdentityProvider;
  assurance: Assurance;
  title: LocalText;
  orgUnit: LocalText | null;
  region: Region | null;
  customerType: CustomerType | null;
  /** Customer platform roles from the customer type (decision step 4). */
  platformRoles: string[];
  oid: string;
  udpCid: string | null;
  /** Profile picture under public/, e.g. avatars/uae/fatima.svg. The first letter shows when it is missing. */
  avatar?: string;
}
