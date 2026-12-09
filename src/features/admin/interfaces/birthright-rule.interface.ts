import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { BirthrightStatus } from '../enums/birthright-status.enum';

/** A designation in an organization unit, and the roles it gets by default (SRS-SS-AUTHZ 5.14). */
export interface BirthrightRule {
  id: string;
  title: LocalText;
  orgUnit: LocalText;
  roles: string[];
  status: BirthrightStatus;
  date: string;
}
