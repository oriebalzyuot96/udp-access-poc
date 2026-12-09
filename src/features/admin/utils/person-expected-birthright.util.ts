import type { Person } from '../../../core/data/interfaces/person.interface';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import type { BirthrightData } from '../interfaces/birthright-data.interface';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';

/**
 * B-04: the birthright rules that match the person's designation, unit (or a unit above it, when the rule includes
 * the units below) and grade. Only published rules and rules waiting for approval; an unknown grade does not exclude.
 */
export function personExpectedBirthright(person: Person, data: BirthrightData | null): BirthrightRule[] {
  if (!data) return [];
  const unit = data.units.find((u) => u.name.en === person.orgUnit?.en);
  if (!unit) return [];
  const above: string[] = [];
  for (let parent = data.units.find((u) => u.id === unit.parentId); parent; parent = data.units.find((u) => u.id === parent?.parentId)) above.push(parent.id);
  const grade = data.staff.find((s) => s.personId === person.id)?.grade;
  return data.rules.filter(
    (r) =>
      (r.status === BirthrightStatus.Published || r.status === BirthrightStatus.InApproval) &&
      !r.retires &&
      r.title.en === person.title.en &&
      (r.unitId === unit.id || (r.includeBelow && above.includes(r.unitId))) &&
      (r.minGrade === null || grade === undefined || grade >= r.minGrade),
  );
}
