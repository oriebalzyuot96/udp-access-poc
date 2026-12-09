import { AssignmentSource } from '../../../core/data/enums/assignment-source.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import { BirthrightChange } from '../enums/birthright-change.enum';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import type { BirthrightContext } from '../interfaces/birthright-context.interface';
import type { BirthrightEffect } from '../interfaces/birthright-effect.interface';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';
import { birthrightMatches } from './birthright-matches.util';

/**
 * Who would gain or lose each role if this version replaced the published one today (AS-BRT-03, AS-BRT-06).
 * A role is lost only when no other published rule gives it and the person does not also hold it through an
 * approved request. Conflicts are the separation-of-duties rules a gain would break with what the person holds.
 */
export function birthrightEffect(rule: BirthrightRule, ctx: BirthrightContext): BirthrightEffect[] {
  const { sel } = ctx;
  const base = ctx.rules.find((r) => r.ruleKey === rule.ruleKey && r.id !== rule.id && r.status === BirthrightStatus.Published);
  const otherPublished = ctx.rules.filter((r) => r.ruleKey !== rule.ruleKey && r.status === BirthrightStatus.Published);
  const newPeople = rule.retires ? [] : birthrightMatches(rule, ctx);
  const effects: BirthrightEffect[] = [];

  const holds = (personId: string, roleId: string, source?: (s: AssignmentSource) => boolean): boolean =>
    sel.assignmentsOf(personId).some((a) => a.roleId === roleId && sel.inEffect(a) && (!source || source(a.source)));

  for (const person of newPeople) {
    const held = sel.heldPermissions(person.id);
    for (const grant of rule.grants) {
      if (holds(person.id, grant.roleId)) continue;
      const role = sel.publishedRole(grant.roleId) ?? sel.findRole(grant.roleId);
      const adds = new Set(role ? sel.rolePermissions(role) : []);
      const conflicts: LocalText[] = ctx.conflicts
        .filter((c) => (adds.has(c.first) && (held.has(c.second) || adds.has(c.second))) || (adds.has(c.second) && held.has(c.first)))
        .map((c) => c.name);
      effects.push({ id: `${person.id}-${grant.roleId}-gain`, personId: person.id, roleId: grant.roleId, change: BirthrightChange.Gain, conflicts });
    }
  }

  if (base) {
    for (const person of birthrightMatches(base, ctx)) {
      const stillMatched = newPeople.some((p) => p.id === person.id);
      for (const grant of base.grants) {
        if (stillMatched && rule.grants.some((g) => g.roleId === grant.roleId)) continue;
        const givenElsewhere = otherPublished.some((r) => r.grants.some((g) => g.roleId === grant.roleId) && birthrightMatches(r, ctx).some((p) => p.id === person.id));
        if (givenElsewhere || holds(person.id, grant.roleId, (s) => s !== AssignmentSource.Birthright)) continue;
        effects.push({ id: `${person.id}-${grant.roleId}-lose`, personId: person.id, roleId: grant.roleId, change: BirthrightChange.Lose, conflicts: [] });
      }
    }
  }
  return effects;
}
