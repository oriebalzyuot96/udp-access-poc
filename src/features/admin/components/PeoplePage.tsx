import { Link, useParams } from 'react-router';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { DOMAIN_LABEL, SOURCE_LABEL } from '../../../core/authz/constants/labels.constants';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiEmptyState, UiInlineAlert, UiStatGrid } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { Page, PageSplit } from '../../layout/components/Page';
import { PEOPLE_ACCESS_STATUS } from '../constants/people-access-status.constants';
import { PERSON_ASSIGNMENT_STATUS } from '../constants/person-assignment-status.constants';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';
import { SaviyntDomainMode } from '../enums/saviynt-domain-mode.enum';
import { usePeopleRows } from '../hooks/use-people-rows.hook';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import { useBirthrightData } from '../hooks/use-birthright-data.hook';
import type { PeopleRow } from '../interfaces/people-row.interface';
import { personAssignmentStatus } from '../utils/person-assignment-status.util';
import { PersonAccessTabs } from './PersonAccessTabs';
import { PersonActions } from './PersonActions';
import { PersonThreeStatuses } from './PersonThreeStatuses';
import { PersonIdentityCard } from './PersonIdentityCard';
import { PersonProfileSources } from './PersonProfileSources';
import { PersonLifecycle } from './PersonLifecycle';
import { PersonTwoAccounts } from './PersonTwoAccounts';
import { PersonNoAccess } from './PersonNoAccess';
import { scopeText as scopeWords } from '../utils/scope-text.util';

const STATUS_ORDER = [PeopleAccessStatus.NoAccess, PeopleAccessStatus.Active, PeopleAccessStatus.Expiring, PeopleAccessStatus.Suspended];

/**
 * Wireframe B-03: every staff identity from DGE (read-only), including people with no access so new joiners can be
 * followed up by platform admins. A domain admin or owner sees only people with a role or a waiting request in their domains (AC-UM-12).
 */
export function PeoplePage() {
  const { t, local, formatDateTime } = useI18n();
  const { can } = usePermission();
  const { domains } = useAdminScope();
  const rows = usePeopleRows();

  return (
    <Page title={t('people.title')} lead={t('people.lead')} source="Wireframe B-03">
      <UiStatGrid
        label={t('people.stats')}
        items={STATUS_ORDER.map((s) => ({ id: s, value: rows.filter((r) => r.status === s).length, label: t(PEOPLE_ACCESS_STATUS[s].label) }))}
      />
      <UiInlineAlert>{t(domains ? 'people.scopeDomain' : 'people.scopeAll', { domains: (domains ?? []).map((d) => t(DOMAIN_LABEL[d])).join(t('common.listSeparator')) })}</UiInlineAlert>
      <DataTable<PeopleRow>
        caption={t('people.title')}
        exportName={can(PageKey.AdminPeople, ActionType.Export) ? 'people' : null}
        rows={rows}
        rowKey={(r) => r.person.id}
        columns={[
          { id: 'name', header: t('people.name'), rowHeader: true, sortValue: (r) => local(r.person.name), cell: (r) => <Link to={routeTo(RoutePath.Person, { id: r.person.id })}>{local(r.person.name)}</Link> },
          { id: 'unit', header: t('people.unit'), cell: (r) => (r.person.orgUnit ? local(r.person.orgUnit) : '—') },
          { id: 'title', header: t('people.designation'), cell: (r) => local(r.person.title) },
          { id: 'domain', header: t('people.domain'), cell: (r) => r.domains.map((d) => t(DOMAIN_LABEL[d])).join(t('common.listSeparator')) || '—' },
          {
            id: 'status',
            primary: true,
            header: t('people.access'),
            sortValue: (r) => STATUS_ORDER.indexOf(r.status),
            cell: (r) => <UiBadge tone={PEOPLE_ACCESS_STATUS[r.status].tone}>{t(PEOPLE_ACCESS_STATUS[r.status].label)}</UiBadge>,
          },
          { id: 'roles', header: t('people.roleCount'), sortValue: (r) => r.assignments.length, cell: (r) => String(r.assignments.length) },
          {
            id: 'lastSignIn',
            header: t('people.lastSignIn'),
            dateValue: (r) => r.person.lastSignIn ?? null,
            sortValue: (r) => r.person.lastSignIn ?? '',
            cell: (r) => (r.person.lastSignIn ? formatDateTime(r.person.lastSignIn) : t('people.never')),
          },
        ]}
      />
    </Page>
  );
}

/**
 * Wireframes B-04 (no access) and B-05 (with access). Identity is read-only (DGE); assignments are read-only outside
 * interim mode (AS-ASG-05). A domain admin sees only the roles of their domains (AC-UM-18) and may not open a person
 * who holds roles only in other domains.
 */
export function PersonPage() {
  const { t, local, formatDate } = useI18n();
  const { id } = useParams();
  const { sel } = useAccessStore();
  const { can } = usePermission();
  const { domains } = useAdminScope();
  const saviynt = useSaviynt();
  const birthright = useBirthrightData();
  const rows = usePeopleRows();
  const person = sel.findPerson(id);
  if (!person || person.population !== UserPopulation.Staff) {
    return <Page title={t('common.notFound')}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }
  const row = rows.find((r) => r.person.id === person.id);
  if (!row) {
    return (
      <Page title={t('person.outOfScope')} source="AC-UM-11">
        <UiEmptyState icon={IconName.Lock} text={t('person.outOfScopeText')} />
      </Page>
    );
  }

  const home = person.homeDomain ? saviynt?.domains.find((d) => d.domain === person.homeDomain) : undefined;
  const interimDomain = home && home.mode === SaviyntDomainMode.Interim ? home : null;
  // B-06: only a domain admin of that domain, holding the interim action, and only while interim mode is on.
  const canPropose = !!interimDomain && domains !== null && domains.includes(interimDomain.domain) && can(PageKey.AdminPeople, ActionType.InterimAssign);
  const noAccess = row.status === PeopleAccessStatus.NoAccess && row.assignments.length === 0;
  const props = { row, interimDomain, canPropose, birthright };

  const exportRows = (): string[][] => [
    [t('people.name'), t('people.designation'), t('people.unit'), t('person.role'), t('person.scope'), t('person.source'), t('person.start'), t('person.until'), t('person.statusColumn')],
    ...(row.assignments.length
      ? row.assignments.map((a) => [
          local(person.name),
          local(person.title),
          person.orgUnit ? local(person.orgUnit) : '',
          local(sel.findRole(a.roleId)?.name ?? { en: a.roleId, ar: a.roleId }),
          scopeWords(a.scope, t, ' / '),
          t(SOURCE_LABEL[a.source]),
          formatDate(a.start),
          a.end ? formatDate(a.end) : t('person.noEnd'),
          t(PERSON_ASSIGNMENT_STATUS[personAssignmentStatus(a, sel.today)].label),
        ])
      : [[local(person.name), local(person.title), person.orgUnit ? local(person.orgUnit) : '', t('people.status.noAccess'), '', '', '', '', '']]),
  ];

  return (
    <Page
      title={local(person.name)}
      lead={`${local(person.title)}${person.orgUnit ? ` · ${local(person.orgUnit)}` : ''}`}
      source={noAccess ? 'Wireframe B-04' : 'Wireframe B-05'}
      actions={<PersonActions row={row} canPropose={canPropose} onExport={exportRows} />}
    >
      <PageSplit>
        <PersonIdentityCard row={row} />
        <PersonThreeStatuses person={person} />
        {noAccess ? <PersonNoAccess {...props} /> : <PersonAccessTabs {...props} />}
        <PersonLifecycle person={person} />
        <PersonTwoAccounts person={person} />
        <PersonProfileSources />
      </PageSplit>
    </Page>
  );
}
