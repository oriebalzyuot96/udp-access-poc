import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { canSeePage } from '../../../core/authz/utils/page-access.util';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { ServicesTab } from '../enums/services-tab.enum';
import { TasksPanel } from './TasksPage';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiInlineAlert, UiPageSkeleton, UiSection, UiStatGrid, UiTabs, UiTag, UiTone, useToast } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import { REGISTRATION_DEMO } from '../constants/registration-demo.constants';
import { REGISTRATION_RESULT } from '../constants/registration-result.constants';
import { SERVICE_STATUS } from '../constants/service-status.constants';
import { RegistrationEnvironment } from '../enums/registration-environment.enum';
import { ServiceStatus } from '../enums/service-status.enum';
import { useServiceCatalogue } from '../hooks/use-service-catalogue.hook';
import { useServiceRegistry } from '../hooks/use-service-registry.hook';
import type { RegistrationLogEntry } from '../interfaces/registration-log-entry.interface';
import type { ServiceRecord } from '../interfaces/service-record.interface';
import type { ServiceListViewProps } from '../interfaces/service-list-view-props.interface';
import { ServiceVersionPanel } from './ServiceVersionPanel';
import '../styles/service-registry.scss';
import { ServiceRegistrationChecks } from './ServiceRegistrationChecks';

/**
 * Wireframe B-09: which services registered which permissions, and any registration that is blocked.
 * Read by all admins (B.6.9); platform admins also see the registration log. Nothing here can be typed or edited.
 */
export function ServicesPage() {
  const { t } = useI18n();
  const { can } = usePermission();
  const { notify } = useToast();
  const { data, simulate, simulated } = useServiceRegistry();
  const { rolesUsingPermission } = useServiceCatalogue();
  const [selected, setSelected] = useState<string | null>(null);
  const detail = useRef<HTMLDivElement>(null);
  const isPlatformAdmin = can(PageKey.AdminServices, ActionType.Reconcile);
  const { person } = useSession();
  const [params, setParams] = useSearchParams();
  // Figure 9 / B.1: registrations and operational tasks are two tabs of one page.
  const showTasks = canSeePage(RoutePath.Tasks, person);
  const tab = showTasks && params.get('tab') === ServicesTab.Tasks ? ServicesTab.Tasks : ServicesTab.Registrations;
  const tabs = [
    { value: ServicesTab.Registrations, label: t('services.tab.registrations'), icon: IconName.Grid },
    ...(showTasks ? [{ value: ServicesTab.Tasks, label: t('services.tab.tasks'), icon: IconName.Clipboard }] : []),
  ];

  const select = (id: string): void => {
    setSelected(id);
    requestAnimationFrame(() => detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const runDemo = (): void => {
    const roles = [...new Set(REGISTRATION_DEMO.removed.flatMap((k) => rolesUsingPermission(k).map((r) => r.id)))];
    const version = simulate(roles);
    if (!version) return;
    select(REGISTRATION_DEMO.service);
    notify(
      roles.length > 0 ? t('services.demo.blocked', { version: version.version, count: roles.length }) : t('services.demo.accepted', { version: version.version }),
      roles.length > 0 ? UiTone.Warning : UiTone.Success,
    );
  };

  return (
    <Page
      title={t('services.title')}
      lead={t('services.lead')}
      source="Wireframe B-09 · B-11 · SRS-SS-AUTHZ B.1 · B.3 · 5.12"
      actions={tab === ServicesTab.Registrations && isPlatformAdmin && data && !simulated ? <span className="u-cluster"><AidLabel kind={AidKind.Demo} /><UiButton icon={IconName.Play} variant={UiButtonVariant.Secondary} onClick={runDemo}>{t('services.demo.run')}</UiButton></span> : undefined}
    >
      <UiTabs label={t('services.title')} value={tab} onChange={(v) => setParams(v === ServicesTab.Tasks ? { tab: v } : {}, { replace: true })} tabs={tabs}>
        {tab === ServicesTab.Tasks ? (
          <TasksPanel />
        ) : data ? (
          <>
            <ServicesView registry={data} selected={selected} onSelect={select} showLog={isPlatformAdmin} detailRef={detail} />
            {isPlatformAdmin && <ServiceRegistrationChecks />}
          </>
        ) : (
          <UiPageSkeleton label={t('loader.page')} />
        )}
      </UiTabs>
    </Page>
  );
}

function ServicesView({ registry, selected, onSelect, showLog, detailRef }: ServiceListViewProps) {
  const { t, formatDateTime } = useI18n();
  const { domains } = useAdminScope();
  const { permissions } = useServiceCatalogue();
  const { services, log } = registry;

  // Read by all admins: every domain is listed. A domain admin starts on a service of their own domain.
  const fallback = services.find((s) => domains?.includes(s.domain)) ?? services[0];
  const current = services.find((s) => s.id === selected) ?? fallback;

  const countOf = (s: ServiceRecord): number => permissions.filter((p) => s.resources.includes(p.resource)).length;
  const statusBadge = (status: ServiceStatus) => <UiBadge tone={SERVICE_STATUS[status].tone}>{t(SERVICE_STATUS[status].label)}</UiBadge>;
  const blocked = services.filter((s) => s.status === ServiceStatus.Blocked);

  return (
    <>
      <UiInlineAlert>{t('services.registeredNote')}</UiInlineAlert>
      <UiStatGrid
        label={t('services.stats')}
        items={[
          { id: 'services', value: services.length, label: t('services.stat.services') },
          { id: 'permissions', value: permissions.length, label: t('services.stat.permissions') },
          { id: 'blocked', value: blocked.length, label: t('services.stat.blocked') },
          { id: 'notPromoted', value: services.filter((s) => s.status === ServiceStatus.NotPromoted).length, label: t('services.stat.notPromoted') },
        ]}
      />
      {blocked.length > 0 && (
        <UiInlineAlert tone={UiTone.Warning}>
          {t('services.blockedAlert', { services: blocked.map((s) => s.id).join(t('common.listSeparator')) })}
        </UiInlineAlert>
      )}

      <DataTable<ServiceRecord>
        caption={t('services.list')}
        rows={services}
        rowKey={(s) => s.id}
        columns={[
          { id: 'service', header: t('services.col.service'), rowHeader: true, primary: true, cell: (s) => <span className="svc-key" dir="ltr">{s.id}</span>, sortValue: (s) => s.id },
          { id: 'domain', header: t('services.filter.domain'), cell: (s) => t(DOMAIN_LABEL[s.domain]) },
          { id: 'uat', header: t('services.col.uat'), cell: (s) => <span dir="ltr">{s.uat}</span>, sortValue: (s) => s.uat },
          { id: 'production', header: t('services.col.production'), cell: (s) => (s.production ? <span dir="ltr">{s.production}</span> : t('services.none')), sortValue: (s) => s.production ?? '' },
          { id: 'permissions', header: t('services.stat.permissions'), cell: countOf, sortValue: countOf },
          { id: 'last', header: t('services.col.lastRegistration'), cell: (s) => formatDateTime(s.lastRegistration), sortValue: (s) => s.lastRegistration, dateValue: (s) => s.lastRegistration },
          { id: 'status', header: t('services.col.status'), cell: (s) => statusBadge(s.status), sortValue: (s) => t(SERVICE_STATUS[s.status].label) },
          {
            id: 'open',
            header: t('services.col.details'),
            unsortable: true,
            cell: (s) => (
              <UiButton size={UiButtonSize.Sm} variant={s.id === current?.id ? UiButtonVariant.Secondary : UiButtonVariant.Ghost} iconEnd={IconName.ChevronEnd} onClick={() => onSelect(s.id)}>
                {t('services.showVersions')}
              </UiButton>
            ),
          },
        ]}
      />

      <div ref={detailRef} className="svc-reg__anchor">
        {current && <ServiceVersionPanel key={current.id} service={current} />}
      </div>

      {showLog && (
        <UiSection card icon={IconName.List} title={t('services.log')} lead={t('services.logLead')}>
          <DataTable<RegistrationLogEntry>
            caption={t('services.log')}
            rows={log}
            rowKey={(e) => e.id}
            columns={[
              { id: 'at', header: t('services.log.at'), rowHeader: true, primary: true, cell: (e) => formatDateTime(e.at), sortValue: (e) => e.at, dateValue: (e) => e.at },
              { id: 'service', header: t('services.col.service'), cell: (e) => <span className="svc-key" dir="ltr">{e.service}</span>, sortValue: (e) => e.service },
              { id: 'version', header: t('services.version'), cell: (e) => <span dir="ltr">{e.version}</span>, sortValue: (e) => e.version },
              { id: 'env', header: t('services.log.environment'), cell: (e) => t(e.environment === RegistrationEnvironment.Uat ? 'services.env.uat' : 'services.env.production') },
              { id: 'hash', header: t('services.hash'), cell: (e) => <UiTag>{e.hash}</UiTag>, sortValue: (e) => e.hash },
              { id: 'result', header: t('services.result'), cell: (e) => <UiBadge tone={REGISTRATION_RESULT[e.result].tone}>{t(REGISTRATION_RESULT[e.result].label)}</UiBadge>, sortValue: (e) => t(REGISTRATION_RESULT[e.result].label) },
            ]}
          />
        </UiSection>
      )}
    </>
  );
}
