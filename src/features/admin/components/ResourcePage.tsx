import { Link, useParams } from 'react-router';
import { DOMAIN_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { Exposure } from '../../../core/data/enums/exposure.enum';
import { FieldClass } from '../../../core/data/enums/field-class.enum';
import { OwnerKind } from '../../../core/data/enums/owner-kind.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiEmptyState, UiInlineAlert, UiKeyValue, UiRowList, UiSection, UiTag, UiTone } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import { ResourceFieldMask } from '../enums/resource-field-mask.enum';
import { useServiceCatalogue } from '../hooks/use-service-catalogue.hook';
import type { ServicePermission } from '../interfaces/service-permission.interface';
import { ResourceConflicts } from './ResourceConflicts';
import { ResourceFarmTransfer } from './ResourceFarmTransfer';
import { ResourceClassification } from './ResourceClassification';
import '../styles/service-registry.scss';

/**
 * Wireframe B-10: one resource as its service declared it. Read-only; used by domain admins when they build
 * roles and policies. A customer-facing resource without an owner attribute is rejected at registration (AS-OWN-01).
 */
export function ResourcePage() {
  const { t, local } = useI18n();
  const { key = '' } = useParams();
  const { data } = useAccessStore();
  const { findResource, permissions, rolesUsingPermission } = useServiceCatalogue();
  const resource = findResource(key);
  const back = <UiButton variant={UiButtonVariant.Ghost} icon={IconName.ArrowStart} to={routeTo(RoutePath.Services)}>{t('resource.back')}</UiButton>;

  if (!resource) {
    return <Page title={t('common.notFound')} actions={back}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }

  const actions = permissions.filter((p) => p.resource === resource.key);
  const customerFacing = actions.some((p) => p.exposure.includes(Exposure.External));
  const parent = resource.parent ? findResource(resource.parent) : undefined;
  const policiesOf = (permission: string) => data.policies.filter((p) => p.permission === permission);

  const ownership = resource.owner
    ? t('resource.owner.attribute', { attribute: resource.owner.attribute, kind: t(resource.owner.kind === OwnerKind.Person ? 'resource.owner.person' : 'resource.owner.establishment') })
    : parent
      ? t('resource.owner.inherits', { parent: local(parent.name) })
      : resource.publicReference
        ? t('resource.owner.public')
        : t('resource.owner.none');

  return (
    <Page title={local(resource.name)} lead={t('resource.lead')} source="Wireframe B-10 · AS-OWN-01" actions={back}>
      <UiInlineAlert>{t('resource.readOnly')}</UiInlineAlert>

      <UiSection card icon={IconName.Grid} title={t('resource.about')}>
        <UiKeyValue
          items={[
            { id: 'key', label: t('resource.key'), value: <UiTag>{resource.key}</UiTag> },
            { id: 'domain', label: t('services.filter.domain'), value: t(DOMAIN_LABEL[resource.domain]) },
            { id: 'service', label: t('services.col.service'), value: <span className="svc-key" dir="ltr">{resource.service}</span> },
            { id: 'facing', label: t('resource.customerFacing'), value: t(customerFacing ? 'resource.yes' : 'resource.no') },
            {
              id: 'owner',
              label: t('resource.ownership'),
              value: parent ? <Link to={routeTo(RoutePath.Resource, { key: parent.key })}>{ownership}</Link> : ownership,
            },
          ]}
        />
        {customerFacing && !resource.owner && !parent && !resource.publicReference && <UiInlineAlert tone={UiTone.Danger}>{t('resource.owner.rejected')}</UiInlineAlert>}
        {customerFacing && (resource.owner || parent) && <UiInlineAlert>{t('resource.owner.note')}</UiInlineAlert>}
      </UiSection>

      <UiSection card icon={IconName.Key} title={t('resource.actions')} lead={t('resource.actionsLead')}>
        <DataTable<ServicePermission>
          caption={t('resource.actions')}
          rows={actions}
          rowKey={(p) => p.key}
          columns={[
            { id: 'action', header: t('services.action'), rowHeader: true, primary: true, cell: (p) => local(p.name), sortValue: (p) => local(p.name) },
            { id: 'permission', header: t('services.permission'), cell: (p) => <UiTag>{p.key}</UiTag>, sortValue: (p) => p.key },
            {
              id: 'portals',
              header: t('services.portals'),
              cell: (p) => <span className="u-cluster">{p.exposure.map((e) => <UiBadge key={e}>{t(e === Exposure.Internal ? 'services.internal' : 'services.external')}</UiBadge>)}</span>,
              sortValue: (p) => p.exposure.join(),
            },
            { id: 'sensitivity', header: t('services.sensitivity'), cell: (p) => <UiBadge tone={SENSITIVITY_TONE[p.sensitivity]}>{t(SENSITIVITY_LABEL[p.sensitivity])}</UiBadge>, sortValue: (p) => p.sensitivity },
            { id: 'shareable', header: t('resource.shareable'), cell: (p) => t(p.shareable ? 'resource.yes' : 'resource.no') },
            {
              id: 'roles',
              header: t('resource.roles'),
              sortValue: (p) => rolesUsingPermission(p.key).length,
              cell: (p) => {
                const roles = rolesUsingPermission(p.key);
                if (roles.length === 0) return t('resource.noRoles');
                return (
                  <span className="svc-reg__links">
                    <strong>{roles.length}</strong>
                    {roles.map((r) => <Link key={r.id} to={routeTo(RoutePath.Role, { id: r.id })}>{local(r.name)}</Link>)}
                  </span>
                );
              },
            },
            {
              id: 'policies',
              header: t('services.policies'),
              sortValue: (p) => policiesOf(p.key).length,
              cell: (p) => {
                const policies = policiesOf(p.key);
                return policies.length === 0 ? '—' : <span className="svc-reg__links">{policies.map((x) => <Link key={x.id} to={routeTo(RoutePath.Policy, { id: x.id })}>{x.id}</Link>)}</span>;
              },
            },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.Filter} title={t('resource.attributes')} lead={t('resource.attributesLead')}>
        <UiRowList
          rows={resource.attributes.map((a) => ({
            id: a.key,
            icon: a.filterable ? IconName.Filter : IconName.List,
            title: <UiTag>{a.key}</UiTag>,
            meta: a.policies.length > 0 ? (
              <span className="svc-reg__links">
                {t('resource.usedByPolicies')}
                {a.policies.map((id) => <Link key={id} to={routeTo(RoutePath.Policy, { id })}>{id}</Link>)}
              </span>
            ) : t('resource.noPolicies'),
            end: a.filterable ? <UiBadge tone={UiTone.Info}>{t('resource.filterable')}</UiBadge> : <UiBadge>{t('resource.recordOnly')}</UiBadge>,
          }))}
        />
      </UiSection>

      <UiSection card icon={IconName.EyeOff} title={t('services.protectedFields')} lead={t('resource.fieldsLead')}>
        {resource.fields.length === 0 ? (
          <UiEmptyState icon={IconName.Check} text={t('resource.noFields')} />
        ) : (
          <UiRowList
            rows={resource.fields.map((f) => ({
              id: f.name,
              icon: IconName.EyeOff,
              title: local(f.label),
              meta: (
                <>
                  {t(f.mask === ResourceFieldMask.Last4 ? 'resource.mask.last4' : 'resource.mask.full')} · {t('services.revealedBy')} <UiTag>{f.permission}</UiTag>
                </>
              ),
              end: (
                <UiBadge tone={f.fieldClass === FieldClass.Sensitive ? UiTone.Warning : UiTone.Info}>
                  {t(f.fieldClass === FieldClass.Sensitive ? 'services.sensitive' : 'services.personal')}
                </UiBadge>
              ),
            }))}
          />
        )}
      </UiSection>

      <ResourceClassification resource={resource} />
      <ResourceConflicts actions={actions.map((p) => p.key)} />
      {resource.key === 'ah:farm' && <ResourceFarmTransfer />}
    </Page>
  );
}
