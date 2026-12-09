import { SuspendReason } from '../../../core/data/enums/suspend-reason.enum';
import { useState } from 'react';
import { Link } from 'react-router';
import { DELEGATION_STATUS_LABEL, DOMAIN_LABEL, REGION_LABEL, SOURCE_LABEL } from '../../../core/authz/constants/labels.constants';
import { AssignmentSource } from '../../../core/data/enums/assignment-source.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import type { Delegation } from '../../../core/data/interfaces/delegation.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiEmptyState, UiInlineAlert, UiRowList, UiTabs, UiTag, UiTone, useToast } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { PERSON_ASSIGNMENT_STATUS } from '../constants/person-assignment-status.constants';
import { PERSON_SUSPEND_REASON } from '../constants/person-suspend-reason.constants';
import { PersonTab } from '../enums/person-tab.enum';
import { usePersonHistory } from '../hooks/use-person-history.hook';
import type { PersonViewProps } from '../interfaces/person-view-props.interface';
import { personAssignmentStatus } from '../utils/person-assignment-status.util';
import { personIsExpiring } from '../utils/person-is-expiring.util';

/**
 * Wireframe B-05: assignments (read-only: they change in Saviynt, or through the interim form where interim mode is on),
 * the effective permissions they give, delegations held and history. Only the admin's domains are shown (AC-UM-18).
 */
export function PersonAccessTabs({ row, interimDomain }: PersonViewProps) {
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { sel } = useAccessStore();
  const { notify } = useToast();
  const [tab, setTab] = useState<PersonTab>(PersonTab.Assignments);
  const { person, assignments } = row;
  const history = usePersonHistory(person, assignments);
  const delegations = sel.delegationsOf(person.id);

  // Suspended, ended and pending assignments give nothing (FRS-UDP-UM 10.1).
  const effective = new Map<string, string[]>();
  for (const a of assignments) {
    const role = sel.findRole(a.roleId);
    if (!role || role.status !== RoleStatus.Published || personAssignmentStatus(a, sel.today) !== AssignmentStatus.Active) continue;
    for (const key of sel.rolePermissions(role)) effective.set(key, [...(effective.get(key) ?? []), local(role.name)]);
  }
  const permissions = [...effective.keys()].sort();

  const roleName = (a: Assignment): string => local(sel.findRole(a.roleId)?.name ?? { en: a.roleId, ar: a.roleId });
  const scopeText = (a: Assignment): string =>
    a.scope.kind === ScopeKind.Everywhere ? t('scope.everywhere') : a.scope.regions.map((r) => t(REGION_LABEL[r])).join(t('common.listSeparator'));

  const panel = (() => {
    switch (tab) {
      case PersonTab.Assignments:
        return (
          <div className="u-stack">
            <UiInlineAlert>{t(interimDomain ? 'person.readOnlyInterim' : 'person.readOnly')}</UiInlineAlert>
            {row.hiddenCount > 0 && <UiInlineAlert icon={IconName.EyeOff}>{t('person.hiddenOther', { count: row.hiddenCount })}</UiInlineAlert>}
            <DataTable<Assignment>
              caption={t('person.assignments')}
              exportName={`${person.id}-assignments`}
              rows={assignments}
              rowKey={(a) => a.id}
              columns={[
                {
                  id: 'role',
                  header: t('person.role'),
                  rowHeader: true,
                  cell: (a) => {
                    const role = sel.findRole(a.roleId);
                    const version = a.roleVersion ?? role?.version;
                    return (
                      <span className="u-cluster">
                        {role ? <Link to={routeTo(RoutePath.Role, { id: role.id })}>{local(role.name)}</Link> : a.roleId}
                        {version !== undefined && <UiTag>{t('person.version', { version })}</UiTag>}
                      </span>
                    );
                  },
                  sortValue: roleName,
                },
                { id: 'domain', header: t('people.domain'), cell: (a) => { const role = sel.findRole(a.roleId); return role ? t(DOMAIN_LABEL[role.domain]) : '—'; } },
                { id: 'scope', header: t('person.scope'), cell: scopeText },
                { id: 'source', header: t('person.source'), cell: (a) => <UiBadge tone={a.source === AssignmentSource.Interim ? UiTone.Warning : UiTone.Info}>{t(SOURCE_LABEL[a.source])}</UiBadge> },
                { id: 'start', header: t('person.start'), dateValue: (a) => a.start, sortValue: (a) => a.start, cell: (a) => formatDate(a.start) },
                { id: 'end', header: t('person.until'), dateValue: (a) => a.end, sortValue: (a) => a.end ?? '9999', cell: (a) => (a.end ? formatDate(a.end) : t('person.noEnd')) },
                { id: 'lastUsed', header: t('person.lastUsed'), dateValue: (a) => a.lastUsed ?? null, sortValue: (a) => a.lastUsed ?? '', cell: (a) => (a.lastUsed ? formatDateTime(a.lastUsed) : t('person.neverUsed')) },
                {
                  id: 'status',
                  primary: true,
                  header: t('person.statusColumn'),
                  sortValue: (a) => personAssignmentStatus(a, sel.today),
                  cell: (a) => {
                    const status = personAssignmentStatus(a, sel.today);
                    const meta = PERSON_ASSIGNMENT_STATUS[status];
                    return (
                      <span className="u-stack">
                        <span className="u-cluster">
                          <UiBadge tone={meta.tone}>{t(meta.label)}</UiBadge>
                          {personIsExpiring(a, sel.today) && <UiBadge tone={UiTone.Warning}>{t('people.status.expiring')}</UiBadge>}
                        </span>
                        {status === AssignmentStatus.Suspended && (
                          <span className="u-muted">
                            {a.suspendedReason ? t(PERSON_SUSPEND_REASON[a.suspendedReason]) : ''}
                            {a.checkedAt ? ` · ${t(a.suspendedReason === SuspendReason.ByAdministrator ? 'person.suspendedOn' : 'person.nightlyCheck', { date: formatDate(a.checkedAt) })}` : ''}
                          </span>
                        )}
                      </span>
                    );
                  },
                },
                {
                  id: 'actions',
                  header: t('person.actions'),
                  unsortable: true,
                  cell: (a) => (
                    <span className="u-cluster">
                      {a.source !== AssignmentSource.Interim && (
                        <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Link} onClick={() => notify(t('person.saviyntOpened', { name: `${local(person.name)} · ${roleName(a)}` }), UiTone.Info)}>
                          {t('person.openInSaviyntShort')}
                        </UiButton>
                      )}
                      <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Flask} to={`${RoutePath.Simulator}?person=${encodeURIComponent(person.id)}&role=${encodeURIComponent(a.roleId)}`}>
                        {t('person.explainShort')}
                      </UiButton>
                    </span>
                  ),
                },
              ]}
            />
          </div>
        );
      case PersonTab.Permissions:
        return permissions.length === 0 ? (
          <UiEmptyState icon={IconName.Shield} text={t('person.effectiveNone')} />
        ) : (
          <UiRowList
            rows={permissions.map((key) => ({
              id: key,
              title: local(sel.findPermission(key)?.name ?? { en: key, ar: key }),
              meta: t('person.through', { roles: (effective.get(key) ?? []).join(t('common.listSeparator')) }),
              end: <UiTag>{key}</UiTag>,
            }))}
          />
        );
      case PersonTab.Delegations:
        return delegations.length === 0 ? (
          <UiEmptyState icon={IconName.Building} text={t('person.delegationsNone')} />
        ) : (
          <UiRowList
            rows={delegations.map((d: Delegation) => ({
              id: d.id,
              title: local(sel.findEstablishment(d.establishmentId)?.name ?? { en: d.establishmentId, ar: d.establishmentId }),
              meta: `${local(d.capacity)} · ${t('person.validUntil', { date: formatDate(d.validUntil) })}`,
              end: <UiBadge>{t(DELEGATION_STATUS_LABEL[d.status])}</UiBadge>,
            }))}
          />
        );
      case PersonTab.History:
        return history.length === 0 ? (
          <UiEmptyState text={t('person.historyNone')} />
        ) : (
          <UiRowList rows={history.map((h) => ({ id: h.id, icon: h.icon, title: h.text, meta: [h.at.length > 10 ? formatDateTime(h.at) : formatDate(h.at), h.meta].filter(Boolean).join(' · ') }))} />
        );
    }
  })();

  return (
    <UiTabs
      label={t('person.tabs')}
      value={tab}
      onChange={setTab}
      tabs={[
        { value: PersonTab.Assignments, label: t('person.tab.assignments', { count: assignments.length }), icon: IconName.Layers },
        { value: PersonTab.Permissions, label: t('person.tab.permissions', { count: permissions.length }), icon: IconName.Shield },
        { value: PersonTab.Delegations, label: t('person.tab.delegations', { count: delegations.length }), icon: IconName.Building },
        { value: PersonTab.History, label: t('person.tab.history'), icon: IconName.Clock },
      ]}
    >
      {panel}
    </UiTabs>
  );
}
