import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';

/**
 * Same-holder conflicts: two permissions one person may never hold together, so a role with both is refused (AS-ROL-05).
 * DUMMY: conflicts.json declares only same-record rules today; a rule there with "kind": "same-holder" is used too.
 */
export const ROLE_SAME_HOLDER_CONFLICTS: ConflictRule[] = [
  {
    id: 'SOD-PLAT-01',
    name: { en: 'Define roles and approve role changes', ar: 'تعريف الأدوار واعتماد تغييراتها' },
    first: 'platform:role:manage',
    second: 'platform:role:approve',
    message: { en: 'The person who prepares a role cannot approve it.', ar: 'من يُعِدّ الدور لا يعتمده.' },
  },
  {
    // AC-17: a role edited to add "approve" next to "submit" on permits is refused.
    id: 'SOD-LIC-01',
    name: { en: 'Submit and approve import permits', ar: 'تقديم تصاريح الاستيراد واعتمادها' },
    first: 'lic:permit:submit',
    second: 'lic:permit:approve',
    message: { en: 'One role may not both submit and approve permits.', ar: 'لا يجمع دور واحد بين تقديم التصاريح واعتمادها.' },
  },
];
