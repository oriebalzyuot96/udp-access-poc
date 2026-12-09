import { useState } from 'react';
import { SOURCE_LABEL, REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiDropdown, UiSection, UiTag } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import type { ReportHolderRow } from '../interfaces/report-holder-row.interface';

/**
 * AS-AC-12 / AC-UM-13: an auditor asks who can perform one action. Every holder is listed with the scope, the role it
 * comes through, who approved it, its dates and its last use.
 */
export function ReportHolders({ canExport }: { canExport: boolean }) {
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { data, roles, sel } = useAccessStore();
  const scope = useAdminScope();
  const permissions = data.permissions.filter((p) => scope.inScope(p.key.split(':')[0] ?? ''));
  const [key, setKey] = useState(permissions.find((p) => p.key.endsWith(':approve'))?.key ?? permissions[0]?.key ?? '');

  const rows: ReportHolderRow[] = data.assignments
    .filter((a) => sel.inEffect(a))
    .flatMap((a) => {
      const role = roles.find((r) => r.id === a.roleId && r.status === RoleStatus.Published);
      const person = sel.findPerson(a.personId);
      if (!role || !person || !sel.rolePermissions(role).includes(key)) return [];
      return [{ id: a.id, assignment: a, person: local(person.name), role: local(role.name) }];
    });
  const scopeText = (a: Assignment): string =>
    a.scope.kind === ScopeKind.Everywhere ? t('scope.everywhere') : a.scope.regions.map((r) => t(REGION_LABEL[r])).join(t('common.listSeparator'));
  const approver = (a: Assignment): string => {
    if (!a.approvedBy) return t('reports.holders.byRule');
    const p = sel.findPerson(a.approvedBy);
    return p ? local(p.name) : a.approvedBy;
  };

  return (
    <UiSection title={t('reports.holders.title')} icon={IconName.Users} lead={t('reports.holders.lead')}>
      <UiDropdown label={t('reports.holders.permission')} value={key} onChange={setKey} options={permissions.map((p) => ({ value: p.key, label: local(p.name), hint: p.key }))} />
      <DataTable<ReportHolderRow>
        key={key}
        caption={t('reports.holders.caption', { permission: key })}
        rows={rows}
        rowKey={(r) => r.id}
        exportName={canExport ? t('reports.holders.export') : null}
        columns={[
          { id: 'person', header: t('reports.holders.person'), rowHeader: true, primary: true, sortValue: (r) => r.person, cell: (r) => r.person },
          { id: 'role', header: t('reports.holders.role'), cell: (r) => r.role },
          { id: 'scope', header: t('reports.holders.scope'), cell: (r) => scopeText(r.assignment) },
          { id: 'source', header: t('reports.holders.source'), cell: (r) => <UiTag>{t(SOURCE_LABEL[r.assignment.source])}</UiTag> },
          { id: 'approver', header: t('reports.holders.approver'), cell: (r) => approver(r.assignment) },
          { id: 'dates', header: t('reports.holders.dates'), cell: (r) => t('reports.holders.range', { from: formatDate(r.assignment.start), to: r.assignment.end ? formatDate(r.assignment.end) : t('reports.holders.open') }) },
          { id: 'lastUsed', header: t('reports.holders.lastUsed'), sortValue: (r) => r.assignment.lastUsed ?? '', cell: (r) => (r.assignment.lastUsed ? formatDateTime(r.assignment.lastUsed) : t('reports.holders.never')) },
        ]}
      />
    </UiSection>
  );
}
