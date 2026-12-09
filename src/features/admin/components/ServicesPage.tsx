import { DataTable } from '../../layout/components/DataTable';
import { DOMAIN_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { Exposure } from '../../../core/data/enums/exposure.enum';
import { FieldClass } from '../../../core/data/enums/field-class.enum';
import type { Permission } from '../../../core/data/interfaces/permission.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { Page } from '../../layout/components/Page';
import { IconName, UiBadge, UiHeadingLevel, UiInlineAlert, UiRowList, UiSection, UiTag, UiTone } from '../../../shared/ui';

/** Wireframes B-09 and B-10: services register their own resources and actions; nobody types them in. */
export function ServicesPage() {
  const { t, local } = useI18n();
  const { data } = useAccessStore();

  return (
    <Page title={t('services.title')} lead={t('services.lead')} source="Wireframes B-09, B-10">
      <UiInlineAlert>{t('services.note')}</UiInlineAlert>
      {data.resources.map((resource) => (
        <UiSection
          key={resource.key}
          card
          icon={IconName.Grid}
          title={`${local(resource.name)} · ${resource.key}`}
          actions={
            <>
              <UiBadge>{t(DOMAIN_LABEL[resource.domain])}</UiBadge>
              {resource.owned && <UiBadge tone={UiTone.Info}>{t('services.owned')}</UiBadge>}
            </>
          }
        >
          <DataTable<Permission>
            caption={t('services.permissionsOf', { name: local(resource.name) })}
            rows={data.permissions.filter((p) => p.resource === resource.key)}
            rowKey={(p) => p.key}
            columns={[
              { id: 'key', header: t('services.permission'), rowHeader: true, cell: (p) => <UiTag>{p.key}</UiTag> },
              { id: 'name', header: t('services.action'), cell: (p) => local(p.name) },
              { id: 'sensitivity', primary: true, header: t('services.sensitivity'), cell: (p) => <UiBadge tone={SENSITIVITY_TONE[p.sensitivity]}>{t(SENSITIVITY_LABEL[p.sensitivity])}</UiBadge> },
              {
                id: 'portals',
                header: t('services.portals'),
                cell: (p) => (
                  <span className="u-cluster">
                    {p.exposure.map((e) => <UiBadge key={e}>{t(e === Exposure.Internal ? 'services.internal' : 'services.external')}</UiBadge>)}
                  </span>
                ),
              },
              {
                id: 'policies',
                header: t('services.policies'),
                cell: (p) => <span className="u-cluster">{data.policies.filter((x) => x.permission === p.key).map((x) => <UiTag key={x.id}>{x.id}</UiTag>)}</span>,
              },
            ]}
          />
          {resource.fields.length > 0 && (
            <UiSection title={t('services.protectedFields')} level={UiHeadingLevel.H3}>
              <UiRowList
                rows={resource.fields.map((f) => ({
                  id: f.name,
                  icon: IconName.EyeOff,
                  title: local(f.label),
                  meta: <>{t('services.revealedBy')} <UiTag>{f.permission}</UiTag></>,
                  end: (
                    <UiBadge tone={f.fieldClass === FieldClass.Sensitive ? UiTone.Warning : UiTone.Info}>
                      {t(f.fieldClass === FieldClass.Sensitive ? 'services.sensitive' : 'services.personal')}
                    </UiBadge>
                  ),
                }))}
              />
            </UiSection>
          )}
        </UiSection>
      ))}
    </Page>
  );
}
