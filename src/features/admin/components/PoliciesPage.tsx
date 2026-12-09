import { Link } from 'react-router';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiButton, UiEmptyState, UiPageSkeleton, UiTag } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import { POLICY_LABELS } from '../constants/policy-labels.constants';
import { usePolicies } from '../hooks/use-policies.hook';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import { policyLatestVersions } from '../utils/policy-latest-versions.util';

/** Wireframe B-14 list: the policies of the admin's domains, latest version of each (SRS-SS-AUTHZ B.4). */
export function PoliciesPage() {
  const { t, local, formatDate } = useI18n();
  const { data } = useAccessStore();
  const { can } = usePermission();
  const { inScope } = useAdminScope();
  const { versions } = usePolicies();
  const rows = versions ? policyLatestVersions(versions).filter((p) => inScope(p.domain)) : null;
  const permissionName = (key: string): string => {
    const p = data.permissions.find((x) => x.key === key);
    return p ? local(p.name) : key;
  };

  return (
    <Page
      title={t('policies.title')}
      lead={t('policies.lead')}
      source="Wireframe B-14"
      actions={can(PageKey.AdminPolicies, ActionType.Create) ? <UiButton to={RoutePath.PolicyNew} icon={IconName.Plus}>{t('policies.new')}</UiButton> : undefined}
    >
      {!rows ? (
        <UiPageSkeleton label={t('loader.page')} />
      ) : !rows.length ? (
        <UiEmptyState icon={IconName.Sliders} text={t('policies.empty')} />
      ) : (
        <DataTable<PolicyDefinition>
          caption={t('policies.title')}
          rows={rows}
          rowKey={(p) => p.id}
          columns={[
            {
              id: 'id',
              header: t('policies.col.id'),
              rowHeader: true,
              sortValue: (p) => p.id,
              cell: (p) => (
                <Link to={routeTo(RoutePath.Policy, { id: p.id })} dir="ltr">
                  {p.id} v{p.version}
                </Link>
              ),
            },
            { id: 'name', header: t('policies.col.name'), primary: true, sortValue: (p) => local(p.name), cell: (p) => local(p.name) },
            {
              id: 'appliesTo',
              header: t('policies.col.appliesTo'),
              sortValue: (p) => p.appliesTo.join(' '),
              cell: (p) => (
                <span className="u-cluster">
                  {p.appliesTo.map((k) => (
                    <span key={k} title={permissionName(k)}>
                      <UiTag>{k}</UiTag>
                    </span>
                  ))}
                </span>
              ),
            },
            { id: 'effect', header: t('policies.col.effect'), sortValue: (p) => t(POLICY_LABELS.effect[p.effect]), cell: (p) => t(POLICY_LABELS.effect[p.effect]) },
            {
              id: 'status',
              header: t('policies.col.status'),
              primary: true,
              sortValue: (p) => t(POLICY_LABELS.status[p.status]),
              cell: (p) => <UiBadge tone={POLICY_LABELS.statusTone[p.status]}>{t(POLICY_LABELS.status[p.status])}</UiBadge>,
            },
            { id: 'domain', header: t('policies.col.domain'), sortValue: (p) => t(DOMAIN_LABEL[p.domain]), cell: (p) => t(DOMAIN_LABEL[p.domain]) },
            {
              id: 'updated',
              header: t('policies.col.updated'),
              dateValue: (p) => p.updatedAt,
              sortValue: (p) => p.updatedAt,
              cell: (p) => formatDate(p.updatedAt),
            },
          ]}
        />
      )}
    </Page>
  );
}
