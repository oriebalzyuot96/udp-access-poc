import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import type { Permission } from '../../../core/data/interfaces/permission.interface';

const RANK: Record<Sensitivity, number> = { [Sensitivity.Low]: 0, [Sensitivity.Medium]: 1, [Sensitivity.High]: 2 };

/** B-06 risk: the highest sensitivity among the role's permissions. */
export function interimRisk(permissions: (Permission | undefined)[]): Sensitivity {
  return permissions.reduce<Sensitivity>((top, p) => (p && RANK[p.sensitivity] > RANK[top] ? p.sensitivity : top), Sensitivity.Low);
}
