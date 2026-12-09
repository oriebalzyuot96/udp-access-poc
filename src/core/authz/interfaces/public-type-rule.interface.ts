import type { PublicAction } from '../enums/public-action.enum';
import type { PublicServiceGroup } from '../enums/public-service-group.enum';

/** What one public user type may reach and do, and how they could get more. */
export interface PublicTypeRule {
  /** The sign-in levels this type comes with (SOP1, SOP2, SOP3 or LOCAL). */
  levels: string[];
  services: PublicServiceGroup[];
  actions: PublicAction[];
  /** The SRS lines this rule comes from, shown to testers. */
  sources: string[];
}
