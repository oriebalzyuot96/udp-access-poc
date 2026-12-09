import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import type { BirthrightContext } from '../interfaces/birthright-context.interface';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';
import { birthrightPersonUnit } from './birthright-person-unit.util';
import { birthrightUnitCovers } from './birthright-unit-covers.util';

/** The staff a rule version applies to today: designation, minimum grade, and unit (AS-BRT-01). */
export function birthrightMatches(rule: BirthrightRule, ctx: BirthrightContext): Person[] {
  return ctx.people.filter((p) => {
    if (p.population !== UserPopulation.Staff || p.title.en !== rule.title.en) return false;
    const grade = ctx.staff.find((s) => s.personId === p.id)?.grade ?? null;
    if (rule.minGrade !== null && (grade === null || grade < rule.minGrade)) return false;
    return birthrightUnitCovers(ctx.units, rule.unitId, rule.includeBelow, birthrightPersonUnit(p, ctx.units)?.id);
  });
}
