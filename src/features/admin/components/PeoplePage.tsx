import { DataTable } from '../../layout/components/DataTable';
import { assuranceKey } from '../../../core/data/utils/assurance-label.util';
import { Link, useParams } from 'react-router';
import { REGION_LABEL, SOURCE_LABEL } from '../../../core/authz/constants/labels.constants';
import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { Page, PageSplit } from '../../layout/components/Page';
import { IconName, UiBadge, UiEmptyState, UiInlineAlert, UiKeyValue, UiSection, UiTag, UiTone } from '../../../shared/ui';

/** Wireframe B-03: every staff identity, including people with no access. */
export function PeoplePage() {
  const { t, local } = useI18n();
  const { data, sel } = useAccessStore();
  const staff = data.people.filter((p) => p.population === UserPopulation.Staff);

  return (
    <Page title={t('people.title')} lead={t('people.lead')} source="Wireframe B-03">
      <DataTable<Person>
        caption={t('people.title')}
        rows={staff}
        rowKey={(p) => p.id}
        columns={[
          { id: 'name', header: t('people.name'), rowHeader: true, cell: (p) => <Link to={routeTo(RoutePath.Person, { id: p.id })}>{local(p.name)}</Link> },
          { id: 'unit', header: t('people.unit'), cell: (p) => (p.orgUnit ? local(p.orgUnit) : '—') },
          { id: 'title', header: t('people.designation'), cell: (p) => local(p.title) },
          {
            id: 'access', primary: true,
            header: t('people.access'),
            cell: (p) => {
              const count = sel.assignmentsOf(p.id).length;
              return count ? <UiBadge tone={UiTone.Success}>{t('people.roles', { count })}</UiBadge> : <UiBadge>{t('people.noAccess')}</UiBadge>;
            },
          },
        ]}
      />
    </Page>
  );
}

/** Wireframes B-04 and B-05: one person, their assignments and the permissions they give. */
export function PersonPage() {
  const { t, local, formatDate } = useI18n();
  const { id } = useParams();
  const { sel } = useAccessStore();
  const person = sel.findPerson(id);
  if (!person) return <Page title={t('common.notFound')}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;

  const assignments = sel.assignmentsOf(person.id);
  const effective = [...sel.heldPermissions(person.id)].sort();

  return (
    <Page title={local(person.name)} lead={local(person.title)} source={assignments.length ? 'Wireframe B-05' : 'Wireframe B-04'}>
      <PageSplit>
        <UiSection title={t('person.identity')} icon={IconName.Fingerprint} card>
          <UiKeyValue
            items={[
              { id: 'provider', label: t('person.provider'), value: t(person.provider === IdentityProvider.DgeEntraId ? 'signIn.provider.dge' : 'signIn.provider.local') },
              { id: 'unit', label: t('people.unit'), value: person.orgUnit ? local(person.orgUnit) : '—' },
              { id: 'region', label: t('person.region'), value: person.region ? t(REGION_LABEL[person.region]) : '—' },
              { id: 'oid', label: 'oid', value: <UiTag>{person.oid}</UiTag> },
              { id: 'loa', label: t('person.assurance'), value: <UiTag>{t(assuranceKey(person.assurance))}</UiTag> },
            ]}
          />
          <p className="u-muted">{t('person.identityNote')}</p>
        </UiSection>

        <div className="u-stack">
          <UiSection title={t('person.assignments')} icon={IconName.Layers}>
            {assignments.length === 0 ? (
              <UiInlineAlert>{t('person.noAccess')}</UiInlineAlert>
            ) : (
              <DataTable<Assignment>
                caption={t('person.assignments')}
                rows={assignments}
                rowKey={(a) => a.id}
                columns={[
                  {
                    id: 'role',
                    header: t('person.role'),
                    rowHeader: true,
                    cell: (a) => {
                      const role = sel.findRole(a.roleId);
                      return role ? <Link to={routeTo(RoutePath.Role, { id: role.id })}>{local(role.name)}</Link> : a.roleId;
                    },
                  },
                  {
                    id: 'scope',
                    header: t('person.scope'),
                    cell: (a) => (a.scope.kind === ScopeKind.Everywhere ? t('scope.everywhere') : a.scope.regions.map((r) => t(REGION_LABEL[r])).join(t('common.listSeparator'))),
                  },
                  { id: 'source', header: t('person.source'), cell: (a) => <UiBadge tone={UiTone.Info}>{t(SOURCE_LABEL[a.source])}</UiBadge> },
                  { id: 'until', header: t('person.until'), dateValue: (a) => a.end, cell: (a) => (a.end ? formatDate(a.end) : t('person.noEnd')) },
                ]}
              />
            )}
          </UiSection>
          <UiSection title={t('person.effective')} icon={IconName.Shield}>
            {effective.length === 0 ? (
              <p className="u-muted">{t('person.effectiveNone')}</p>
            ) : (
              <ul className="u-cluster">{effective.map((k) => <li key={k}><UiTag>{k}</UiTag></li>)}</ul>
            )}
          </UiSection>
        </div>
      </PageSplit>
    </Page>
  );
}
