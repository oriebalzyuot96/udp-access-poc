import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useState } from 'react';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { AssignmentSource } from '../../../core/data/enums/assignment-source.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiInlineAlert, UiKeyValue, UiPageSkeleton, UiRowList, UiSection, UiStatGrid, UiTone, useToast } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import { useBirthrightData } from '../hooks/use-birthright-data.hook';
import { ReconcileFindings } from './ReconcileFindings';
import { ReconcileRuns } from './ReconcileRuns';
import { ReconcileSummary } from './ReconcileSummary';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { SaviyntDomainMode } from '../enums/saviynt-domain-mode.enum';
import { SaviyntRunKind } from '../enums/saviynt-run-kind.enum';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import type { SaviyntData } from '../interfaces/saviynt-data.interface';
import type { SaviyntRun } from '../interfaces/saviynt-run.interface';

/**
 * SRS-SS-AUTHZ 5.3, 5.6 and 5.14: DGE Saviynt is the system of record for staff assignments. This page is a
 * simulation of the connector: nothing here talks to a real Saviynt.
 */
export function SaviyntPage() {
  const { t } = useI18n();
  const saviynt = useSaviynt();
  return (
    <Page title={t('saviynt.title')} lead={t('saviynt.lead')} source="SRS-SS-AUTHZ 5.3, 5.6, 5.14">
      {saviynt ? <SaviyntView initial={saviynt} /> : <UiPageSkeleton label={t('loader.page')} />}
    </Page>
  );
}

function SaviyntView({ initial }: { initial: SaviyntData }) {
  const { t, formatDate, formatDateTime } = useI18n();
  const { data } = useAccessStore();
  const birthright = useBirthrightData();
  const { notify } = useToast();
  const { can } = usePermission();
  const [connector, setConnector] = useState(initial.connector);
  const [runs, setRuns] = useState<SaviyntRun[]>(initial.runs);

  const addRun = (kind: SaviyntRunKind, received: number): string => {
    const at = new Date().toISOString();
    setRuns((list) => [{ id: `run-${list.length + 1}-${Date.now()}`, at, kind, received, changed: 0, ok: true }, ...list]);
    return at;
  };
  const syncNow = (): void => {
    const at = addRun(SaviyntRunKind.Sync, 0);
    setConnector((c) => ({ ...c, lastSync: at }));
    notify(t('saviynt.synced'), UiTone.Success);
  };
  const reconcileNow = (): void => {
    const at = addRun(SaviyntRunKind.Reconcile, data.assignments.length);
    setConnector((c) => ({ ...c, lastReconcile: at, lastSync: at }));
    notify(t('saviynt.reconciled'), UiTone.Success);
  };

  const live = initial.domains.filter((d) => d.mode === SaviyntDomainMode.Saviynt).length;

  return (
    <>
      <UiInlineAlert>{t('saviynt.note')}</UiInlineAlert>
      <div className="u-cluster">
        {can(PageKey.AdminSaviynt, ActionType.Sync) && <UiButton icon={IconName.Rotate} onClick={syncNow}>{t('saviynt.syncNow')}</UiButton>}
        {can(PageKey.AdminSaviynt, ActionType.Reconcile) && <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Check} onClick={reconcileNow}>{t('saviynt.reconcileNow')}</UiButton>}
      </div>

      <UiStatGrid
        label={t('saviynt.stats')}
        items={[
          { id: 'live', value: `${live} / ${initial.domains.length}`, label: t('saviynt.stat.live') },
          { id: 'assignments', value: data.assignments.filter((a) => a.source === AssignmentSource.Saviynt).length, label: t('saviynt.stat.assignments') },
          { id: 'birthright', value: birthright ? birthright.rules.filter((b) => b.status === BirthrightStatus.Published).length : '–', label: t('saviynt.stat.birthright') },
          { id: 'findings', value: initial.findings.length, label: t('saviynt.stat.findings') },
        ]}
      />

      <UiSection card icon={IconName.Link} title={t('saviynt.connector')}>
        <UiKeyValue
          items={[
            { id: 'system', label: t('saviynt.system'), value: <span dir="ltr">{connector.system}</span> },
            { id: 'method', label: t('saviynt.method'), value: <span dir="ltr">{connector.method}</span> },
            { id: 'direction', label: t('saviynt.direction'), value: t('saviynt.directionValue') },
            { id: 'schedule', label: t('saviynt.schedule'), value: t('saviynt.scheduleValue', { minutes: connector.syncEveryMinutes }) },
            { id: 'reconcile', label: t('saviynt.reconcile'), value: t('saviynt.reconcileValue', { time: connector.reconcileAt }) },
            { id: 'lastSync', label: t('saviynt.lastSync'), value: formatDateTime(connector.lastSync) },
            { id: 'lastReconcile', label: t('saviynt.lastReconcile'), value: formatDateTime(connector.lastReconcile) },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.Grid} title={t('saviynt.domains')} lead={t('saviynt.domainsLead')}>
        <UiRowList
          rows={initial.domains.map((d) => {
            const isLive = d.mode === SaviyntDomainMode.Saviynt;
            return {
              id: d.domain,
              title: t(DOMAIN_LABEL[d.domain]),
              meta: t(isLive ? 'saviynt.liveSince' : 'saviynt.cutover', { date: formatDate(d.date) }),
              end: <UiBadge tone={isLive ? UiTone.Success : UiTone.Warning}>{t(isLive ? 'saviynt.mode.saviynt' : 'saviynt.mode.interim')}</UiBadge>,
            };
          })}
        />
      </UiSection>

      <UiSection card icon={IconName.Rotate} title={t('saviynt.recon.title')} lead={t('saviynt.recon.lead')}>
        <ReconcileSummary runs={runs} findings={initial.findings} />
      </UiSection>

      <ReconcileFindings findings={initial.findings} />

      <UiSection card icon={IconName.Users} title={t('saviynt.birthright')} lead={t('saviynt.birthrightLead')}>
        <div className="u-cluster">
          <UiButton variant={UiButtonVariant.Secondary} icon={IconName.ArrowEnd} to={RoutePath.Birthright}>{t('saviynt.birthrightLink')}</UiButton>
        </div>
      </UiSection>

      <ReconcileRuns runs={runs} title={t('saviynt.runs')} />
    </>
  );
}
