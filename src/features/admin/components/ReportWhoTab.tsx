import { useState } from 'react';
import { Link } from 'react-router';
import { DOMAIN_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { UiBadge, UiSegmented, type UiTableColumn } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { REPORT_WHO_VIEW_LABEL } from '../constants/report-labels.constants';
import { ReportWhoView } from '../enums/report-who-view.enum';
import type { ReportWhoRow } from '../interfaces/report-who-row.interface';
import { ReportDomainFilter } from './ReportDomainFilter';
import { ReportHolders } from './ReportHolders';

/** Who can do what, by person, role, permission, domain or unit (AS-RPT-01, FRS 11.5). Read-only, from the store. */
export function ReportWhoTab({ canExport }: { canExport: boolean }) {
  const { t, local } = useI18n();
  const { data, roles, sel } = useAccessStore();
  const scope = useAdminScope();
  const [view, setView] = useState<ReportWhoView>(ReportWhoView.Person);
  const [domain, setDomain] = useState('');

  const inDomain = (d: string): boolean => scope.inScope(d) && (!domain || d === domain);
  const keyDomain = (key: string): string => key.split(':')[0] ?? '';

  const rows: ReportWhoRow[] = (() => {
    const staffRoles = roles.filter((r) => r.status === RoleStatus.Published && r.population === UserPopulation.Staff && inDomain(r.domain));
    // Every staff assignment in effect, on a published role of the reader's domains.
    const held = data.assignments
      .filter((a) => sel.inEffect(a))
      .map((a) => ({ a, role: staffRoles.find((r) => r.id === a.roleId), person: sel.findPerson(a.personId) }))
      .filter((x): x is { a: typeof x.a; role: NonNullable<typeof x.role>; person: NonNullable<typeof x.person> } => !!x.role && !!x.person);
    const personRef = (id: string) => ({ id, name: local(sel.findPerson(id)?.name ?? { en: id, ar: id }) });
    const roleRef = (id: string) => ({ id, name: local(sel.findRole(id)?.name ?? { en: id, ar: id }) });
    const unique = <T extends { id: string }>(list: T[]): T[] => [...new Map(list.map((x) => [x.id, x])).values()];
    const permsOf = (list: typeof held): string[] => [...new Set(list.flatMap((x) => sel.rolePermissions(x.role)))].sort();
    const domainsOf = (list: typeof held): string[] => [...new Set(list.map((x) => x.role.domain))];

    switch (view) {
      case ReportWhoView.Person: {
        const ids = [...new Set(held.map((x) => x.person.id))];
        return ids.flatMap((id) => {
          const mine = held.filter((x) => x.person.id === id);
          const p = mine[0]?.person;
          if (!p) return [];
          return {
            id, label: local(p.name), link: routeTo(RoutePath.Person, { id }),
            detail: [local(p.title), p.orgUnit ? local(p.orgUnit) : ''].filter(Boolean).join(' · '),
            domains: domainsOf(mine), people: [], roles: unique(mine.map((x) => roleRef(x.role.id))), permissions: permsOf(mine), sensitivity: null,
          };
        });
      }
      case ReportWhoView.Role:
        return staffRoles.map((role) => {
          const mine = held.filter((x) => x.role.id === role.id);
          return {
            id: role.id, label: local(role.name), link: routeTo(RoutePath.Role, { id: role.id }), detail: t('reports.who.version', { version: role.version }),
            domains: [role.domain], people: unique(mine.map((x) => personRef(x.person.id))), roles: [], permissions: sel.rolePermissions(role), sensitivity: null,
          };
        });
      case ReportWhoView.Permission:
        return data.permissions.filter((p) => inDomain(keyDomain(p.key))).map((perm) => {
          const mine = held.filter((x) => sel.rolePermissions(x.role).includes(perm.key));
          const via = staffRoles.filter((r) => sel.rolePermissions(r).includes(perm.key));
          return {
            id: perm.key, label: local(perm.name), link: null, detail: perm.key, domains: [keyDomain(perm.key)],
            people: unique(mine.map((x) => personRef(x.person.id))), roles: via.map((r) => roleRef(r.id)), permissions: [perm.key], sensitivity: perm.sensitivity,
          };
        });
      case ReportWhoView.Domain: {
        const domains = [...new Set(staffRoles.map((r) => r.domain))];
        return domains.map((d) => {
          const mine = held.filter((x) => x.role.domain === d);
          return {
            id: d, label: t(DOMAIN_LABEL[d as Domain]), link: null, detail: '', domains: [d],
            people: unique(mine.map((x) => personRef(x.person.id))), roles: staffRoles.filter((r) => r.domain === d).map((r) => roleRef(r.id)), permissions: permsOf(mine), sensitivity: null,
          };
        });
      }
      case ReportWhoView.OrgUnit: {
        const units = [...new Set(held.map((x) => x.person.orgUnit?.en ?? ''))];
        return units.map((u) => {
          const mine = held.filter((x) => (x.person.orgUnit?.en ?? '') === u);
          const unit = mine[0]?.person.orgUnit;
          return {
            id: u || 'none', label: unit ? local(unit) : t('reports.who.noUnit'), link: null, detail: '', domains: domainsOf(mine),
            people: unique(mine.map((x) => personRef(x.person.id))), roles: unique(mine.map((x) => roleRef(x.role.id))), permissions: permsOf(mine), sensitivity: null,
          };
        });
      }
    }
  })();

  const links = (list: { id: string; name: string }[], path: RoutePath) =>
    list.length === 0 ? '—' : (
      <ul className="u-cluster">{list.map((x) => <li key={x.id}><Link to={routeTo(path, { id: x.id })}>{x.name}</Link></li>)}</ul>
    );

  const columns: UiTableColumn<ReportWhoRow>[] = [
    { id: 'label', header: t(REPORT_WHO_VIEW_LABEL[view]), rowHeader: true, sortValue: (r) => r.label, cell: (r) => (r.link ? <Link to={r.link}>{r.label}</Link> : r.label) },
  ];
  if (view !== ReportWhoView.Domain && view !== ReportWhoView.OrgUnit) columns.push({ id: 'detail', header: t('reports.who.detail'), cell: (r) => (view === ReportWhoView.Permission ? <span dir="ltr">{r.detail}</span> : r.detail) });
  if (view === ReportWhoView.Permission) columns.push({ id: 'sensitivity', header: t('reports.who.sensitivity'), cell: (r) => (r.sensitivity ? <UiBadge tone={SENSITIVITY_TONE[r.sensitivity]}>{t(SENSITIVITY_LABEL[r.sensitivity])}</UiBadge> : '—') });
  if (view !== ReportWhoView.Domain) columns.push({ id: 'domain', header: t('reports.domain'), cell: (r) => r.domains.map((d) => t(DOMAIN_LABEL[d as Domain])).join(t('common.listSeparator')) });
  if (view !== ReportWhoView.Role) columns.push({ id: 'roles', primary: true, header: t('reports.who.roles'), sortValue: (r) => r.roles.length, cell: (r) => links(r.roles, RoutePath.Role) });
  if (view !== ReportWhoView.Person) columns.push({ id: 'people', primary: true, header: t('reports.who.people'), sortValue: (r) => r.people.length, cell: (r) => links(r.people, RoutePath.Person) });
  if (view !== ReportWhoView.Permission) columns.push({ id: 'permissions', header: t('reports.who.permissions'), sortValue: (r) => r.permissions.length, cell: (r) => t('reports.who.permissionCount', { count: r.permissions.length }) });

  return (
    <div className="u-stack">
      <div className="u-cluster">
        <UiSegmented
          label={t('reports.who.view')}
          value={view}
          onChange={setView}
          options={Object.values(ReportWhoView).map((v) => ({ value: v, label: t(REPORT_WHO_VIEW_LABEL[v]) }))}
        />
        <ReportDomainFilter value={domain} onChange={setDomain} />
      </div>
      <DataTable<ReportWhoRow>
        key={view}
        caption={t('reports.who.caption', { view: t(REPORT_WHO_VIEW_LABEL[view]) })}
        rows={rows}
        rowKey={(r) => r.id}
        exportName={canExport ? t('reports.who.export') : null}
        columns={columns}
      />
      {view === ReportWhoView.Permission && <ReportHolders canExport={canExport} />}
    </div>
  );
}
