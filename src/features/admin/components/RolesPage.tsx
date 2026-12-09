import { DataTable } from '../../layout/components/DataTable';
import { Link } from 'react-router';
import { PERM_MANAGE_ROLES, useHeldPermissions } from '../../../core/authz/hooks/access.hooks';
import { DOMAIN_LABEL, ROLE_STATUS_LABEL, ROLE_STATUS_TONE } from '../../../core/authz/constants/labels.constants';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page } from '../../layout/components/Page';
import { IconName, UiBadge, UiButton } from '../../../shared/ui';

/** Wireframe B-12: roles per domain with version, status and who they are for. */
export function RolesPage() {
  const { t, local } = useI18n();
  const { roles, sel } = useAccessStore();
  const { person } = useSession();
  const canManage = useHeldPermissions(person).has(PERM_MANAGE_ROLES);

  return (
    <Page
      title={t('roles.title')}
      lead={t('roles.lead')}
      source="Wireframe B-12"
      actions={canManage ? <UiButton to={RoutePath.RoleNew} icon={IconName.Plus}>{t('roles.new')}</UiButton> : undefined}
    >
      <DataTable<Role>
        caption={t('roles.title')}
        rows={roles}
        rowKey={(r) => r.id}
        columns={[
          { id: 'name', header: t('roles.name'), rowHeader: true, cell: (r) => <Link to={routeTo(RoutePath.Role, { id: r.id })}>{local(r.name)}</Link> },
          { id: 'domain', header: t('roles.domain'), cell: (r) => t(DOMAIN_LABEL[r.domain]) },
          { id: 'population', header: t('roles.population'), cell: (r) => <UiBadge>{t(r.population === UserPopulation.Staff ? 'population.staff' : 'population.customer')}</UiBadge> },
          { id: 'version', header: t('roles.version'), cell: (r) => <span dir="ltr">v{r.version}</span> },
          { id: 'permissions', header: t('roles.permissions'), cell: (r) => sel.rolePermissions(r).length },
          { id: 'status', primary: true, header: t('roles.status'), cell: (r) => <UiBadge tone={ROLE_STATUS_TONE[r.status]}>{t(ROLE_STATUS_LABEL[r.status])}</UiBadge> },
        ]}
      />
    </Page>
  );
}
