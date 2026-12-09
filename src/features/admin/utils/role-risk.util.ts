import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';

const ORDER = [Sensitivity.Low, Sensitivity.Medium, Sensitivity.High];

/** The highest of a list of sensitivities (Low when empty). */
export function maxSensitivity(levels: Sensitivity[]): Sensitivity {
  return levels.reduce((max, s) => (ORDER.indexOf(s) > ORDER.indexOf(max) ? s : max), Sensitivity.Low);
}

/** AS-ROL-06: the most sensitive permission, one level up when the role may be held with scope Everywhere. */
export function roleRisk(levels: Sensitivity[], scopeTypes: ScopeKind[]): Sensitivity {
  const top = maxSensitivity(levels);
  if (!scopeTypes.includes(ScopeKind.Everywhere) || top === Sensitivity.Low) return top;
  return Sensitivity.High;
}
