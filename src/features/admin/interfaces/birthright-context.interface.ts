import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import type { Person } from '../../../core/data/interfaces/person.interface';
import type { Selectors } from '../../../core/data/types/selectors.type';
import type { BirthrightRule } from './birthright-rule.interface';
import type { BirthrightStaff } from './birthright-staff.interface';
import type { BirthrightUnit } from './birthright-unit.interface';

/** What the effect of a rule is computed from. */
export interface BirthrightContext {
  people: Person[];
  units: BirthrightUnit[];
  staff: BirthrightStaff[];
  rules: BirthrightRule[];
  conflicts: ConflictRule[];
  sel: Selectors;
}
