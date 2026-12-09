import type { Person } from '../../../core/data/interfaces/person.interface';
import type { BirthrightUnit } from '../interfaces/birthright-unit.interface';

/** The unit a person sits in, matched on the unit's English name as HR sends it. */
export function birthrightPersonUnit(person: Person, units: BirthrightUnit[]): BirthrightUnit | undefined {
  return person.orgUnit ? units.find((u) => u.name.en === person.orgUnit?.en) : undefined;
}
