import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { RoleTemplateId } from '../enums/role-template-id.enum';
import type { RoleTemplate } from '../interfaces/role-template.interface';

/** AS-ROL-08: Viewer, Officer, Reviewer, Approver, Domain Administrator. The domain adopts or changes them. */
export const ROLE_TEMPLATES: RoleTemplate[] = [
  { id: RoleTemplateId.Viewer, label: 'roles.template.viewer', name: { en: 'Viewer', ar: 'مُطّلِع' }, verbs: ['view'], platformTasks: [], directReads: false, scopeTypes: [ScopeKind.Region] },
  { id: RoleTemplateId.Officer, label: 'roles.template.officer', name: { en: 'Officer', ar: 'موظف' }, verbs: ['view', 'record', 'conduct'], platformTasks: [], directReads: false, scopeTypes: [ScopeKind.Region] },
  { id: RoleTemplateId.Reviewer, label: 'roles.template.reviewer', name: { en: 'Reviewer', ar: 'مراجِع' }, verbs: ['view'], platformTasks: [], directReads: true, scopeTypes: [ScopeKind.Region] },
  { id: RoleTemplateId.Approver, label: 'roles.template.approver', name: { en: 'Approver', ar: 'معتمِد' }, verbs: ['view', 'approve'], platformTasks: [], directReads: false, scopeTypes: [ScopeKind.Region] },
  {
    id: RoleTemplateId.DomainAdministrator,
    label: 'roles.template.domain-administrator',
    name: { en: 'Domain Administrator', ar: 'مدير النطاق' },
    verbs: ['view'],
    platformTasks: ['platform.manage-roles'],
    directReads: false,
    scopeTypes: [ScopeKind.Everywhere],
  },
];
