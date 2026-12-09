import type { BirthrightRule } from './birthright-rule.interface';
import type { BirthrightStaff } from './birthright-staff.interface';
import type { BirthrightUnit } from './birthright-unit.interface';

/** public/data/{en,ar}/birthright.json */
export interface BirthrightData {
  units: BirthrightUnit[];
  staff: BirthrightStaff[];
  rules: BirthrightRule[];
}
