import type { BirthrightUnit } from '../interfaces/birthright-unit.interface';

/** True when unitId is the rule's unit, or (includeBelow) any unit under it. */
export function birthrightUnitCovers(units: BirthrightUnit[], ruleUnitId: string, includeBelow: boolean, unitId: string | undefined): boolean {
  let current = units.find((u) => u.id === unitId);
  if (!current) return false;
  if (current.id === ruleUnitId) return true;
  if (!includeBelow) return false;
  const seen = new Set<string>();
  while (current?.parentId && !seen.has(current.id)) {
    seen.add(current.id);
    if (current.parentId === ruleUnitId) return true;
    current = units.find((u) => u.id === current?.parentId);
  }
  return false;
}
