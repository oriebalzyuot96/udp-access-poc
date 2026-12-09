import { useMemo, useState } from 'react';
import { DOMAIN_LABEL, SENSITIVITY_LABEL } from '../../../core/authz/constants/labels.constants';
import { Domain } from '../../../core/data/enums/domain.enum';
import { Exposure } from '../../../core/data/enums/exposure.enum';
import { FieldClass } from '../../../core/data/enums/field-class.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiEmptyState, UiFilterChips, UiHeadingLevel, UiInlineAlert, UiRowList, UiSearchField, UiSection, UiStatGrid, UiTag, UiTone } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import type { ServicesFilterState } from '../interfaces/services-filter-state.interface';
import { PermissionCard } from './PermissionCard';
import { SensitivityMeter } from './SensitivityMeter';
import '../styles/services.scss';

const NONE: ReadonlySet<string> = new Set();
const EMPTY_FILTERS: ServicesFilterState = { search: '', domains: NONE, sensitivities: NONE, portals: NONE };
const norm = (text: string): string => text.toLocaleLowerCase();

/** Wireframes B-09 and B-10: services register their own resources and actions; nobody types them in. */
export function ServicesPage() {
  const { t, local } = useI18n();
  const { data } = useAccessStore();
  const [filters, setFilters] = useState<ServicesFilterState>(EMPTY_FILTERS);
  // Which services are open. The first starts open; searching or filtering opens everything that matches.
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(data.resources.slice(0, 1).map((r) => r.key)));

  const toggleIn = (set: ReadonlySet<string>, value: string): ReadonlySet<string> => {
    const next = new Set(set);
    if (!next.delete(value)) next.add(value);
    return next;
  };
  const active = filters.search.trim() !== '' || filters.domains.size > 0 || filters.sensitivities.size > 0 || filters.portals.size > 0;

  const services = useMemo(() => {
    const q = norm(filters.search.trim());
    return data.resources
      .filter((r) => filters.domains.size === 0 || filters.domains.has(r.domain))
      .map((resource) => {
        const permissions = data.permissions.filter((p) => {
          if (p.resource !== resource.key) return false;
          if (filters.sensitivities.size > 0 && !filters.sensitivities.has(p.sensitivity)) return false;
          if (filters.portals.size > 0 && !p.exposure.some((e) => filters.portals.has(e))) return false;
          if (!q) return true;
          return [p.key, local(p.name), local(resource.name), resource.key].some((text) => norm(text).includes(q));
        });
        return { resource, permissions };
      })
      .filter(({ permissions }) => permissions.length > 0);
  }, [data.resources, data.permissions, filters, local]);

  const sensitiveCount = data.permissions.filter((p) => p.sensitivity === Sensitivity.High).length;
  const fieldCount = data.resources.reduce((n, r) => n + r.fields.length, 0);
  const shownPermissions = services.reduce((n, s) => n + s.permissions.length, 0);
  const domains = [...new Set(data.resources.map((r) => r.domain))] as Domain[];

  return (
    <Page title={t('services.title')} lead={t('services.lead')} source="Wireframes B-09, B-10">
      <UiStatGrid
        label={t('services.stats')}
        items={[
          { id: 'services', value: data.resources.length, label: t('services.stat.services') },
          { id: 'permissions', value: data.permissions.length, label: t('services.stat.permissions') },
          { id: 'sensitive', value: sensitiveCount, label: t('services.stat.sensitive') },
          { id: 'fields', value: fieldCount, label: t('services.stat.fields') },
        ]}
      />
      <UiInlineAlert>{t('services.note')}</UiInlineAlert>

      <section className="svc-filters" aria-label={t('services.filters')}>
        <div className="svc-filters__bar">
          <UiSearchField label={t('services.search')} placeholder={t('services.searchPlaceholder')} clearLabel={t('view.clearSearch')} value={filters.search} onChange={(search) => setFilters((f) => ({ ...f, search }))} />
        </div>
        <div className="svc-filters__groups">
          <UiFilterChips
            label={t('services.filter.domain')}
            options={domains.map((d) => ({ value: d, label: t(DOMAIN_LABEL[d]) }))}
            selected={filters.domains}
            onToggle={(v) => setFilters((f) => ({ ...f, domains: toggleIn(f.domains, v) }))}
          />
          <UiFilterChips
            label={t('services.sensitivity')}
            options={[Sensitivity.Low, Sensitivity.Medium, Sensitivity.High].map((s) => ({ value: s, label: t(SENSITIVITY_LABEL[s]) }))}
            selected={filters.sensitivities}
            onToggle={(v) => setFilters((f) => ({ ...f, sensitivities: toggleIn(f.sensitivities, v) }))}
          />
          <UiFilterChips
            label={t('services.portals')}
            options={[Exposure.Internal, Exposure.External].map((e) => ({ value: e, label: t(e === Exposure.Internal ? 'services.internal' : 'services.external') }))}
            selected={filters.portals}
            onToggle={(v) => setFilters((f) => ({ ...f, portals: toggleIn(f.portals, v) }))}
          />
        </div>
      </section>

      <div className="svc-actions">
        <span role="status">{t('services.showing', { permissions: shownPermissions, services: services.length })}</span>
        <span className="u-cluster">
          {active && <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Rotate} onClick={() => setFilters(EMPTY_FILTERS)}>{t('view.clearFilters')}</UiButton>}
          <UiButton variant={UiButtonVariant.Ghost} onClick={() => setOpen(new Set(services.map((s) => s.resource.key)))}>{t('services.openAll')}</UiButton>
          <UiButton variant={UiButtonVariant.Ghost} onClick={() => setOpen(NONE)}>{t('services.closeAll')}</UiButton>
        </span>
      </div>

      {services.length === 0 ? (
        <UiEmptyState icon={IconName.Search} text={t('view.noResults')} />
      ) : (
        <div className="svc-list">
          {services.map(({ resource, permissions }) => (
            <UiSection
              key={resource.key}
              card
              collapsible
              open={active || open.has(resource.key)}
              onOpenChange={(next) => setOpen((o) => { const copy = new Set(o); if (next) copy.add(resource.key); else copy.delete(resource.key); return copy; })}
              toggleLabel={(isOpen) => t(isOpen ? 'common.hide' : 'common.show')}
              icon={IconName.Grid}
              title={local(resource.name)}
              actions={
                <span className="svc-head">
                  <span className="svc-key" dir="ltr">{resource.key}</span>
                  <UiBadge>{t(DOMAIN_LABEL[resource.domain])}</UiBadge>
                  {resource.owned && <UiBadge tone={UiTone.Info}>{t('services.owned')}</UiBadge>}
                  <UiBadge tone={UiTone.Neutral}>{t('services.count', { count: permissions.length })}</UiBadge>
                  <SensitivityMeter permissions={permissions} />
                </span>
              }
            >
              <ul className="perm-grid" aria-label={t('services.permissionsOf', { name: local(resource.name) })}>
                {permissions.map((p) => <PermissionCard key={p.key} permission={p} policies={data.policies.filter((x) => x.permission === p.key).map((x) => x.id)} />)}
              </ul>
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
        </div>
      )}
    </Page>
  );
}
