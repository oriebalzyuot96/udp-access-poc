import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import type { Selectors } from '../../../core/data/types/selectors.type';
import type { BirthrightGrant } from '../interfaces/birthright-grant.interface';

const ORDER: Sensitivity[] = [Sensitivity.Low, Sensitivity.Medium, Sensitivity.High];

/** The highest sensitivity among the permissions the granted roles carry. High means a high-risk role (AS-BRT-02). */
export function birthrightRisk(grants: BirthrightGrant[], sel: Selectors): Sensitivity {
  let risk = Sensitivity.Low;
  for (const grant of grants) {
    const role = sel.findRole(grant.roleId);
    if (!role) continue;
    for (const key of sel.rolePermissions(role)) {
      const level = sel.findPermission(key)?.sensitivity ?? Sensitivity.Low;
      if (ORDER.indexOf(level) > ORDER.indexOf(risk)) risk = level;
    }
  }
  return risk;
}
