import type { BirthrightData } from './birthright-data.interface';
import type { PeopleRow } from './people-row.interface';
import type { SaviyntDomain } from './saviynt-domain.interface';

/** What the parts of the person page (B-04, B-05) share. */
export interface PersonViewProps {
  row: PeopleRow;
  /** The person's home domain when interim mode is on there (AS-ASG-04), else null. */
  interimDomain: SaviyntDomain | null;
  /** True when the signed-in admin may propose an interim assignment for this person. */
  canPropose: boolean;
  /** birthright.json, to show the birthright role expected from the designation; null until loaded. */
  birthright: BirthrightData | null;
}
