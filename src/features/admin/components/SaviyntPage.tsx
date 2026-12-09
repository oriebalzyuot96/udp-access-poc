import { useState } from 'react';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { AssignmentSource } from '../../../core/data/enums/assignment-source.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiEmptyState, UiInlineAlert, UiKeyValue, UiPageSkeleton, UiRowList, UiSection, UiStatGrid, UiTag, UiTone, useToast } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import { SaviyntDomainMode } from '../enums/saviynt-domain-mode.enum';
import { SaviyntFindingKind } from '../enums/saviynt-finding-kind.enum';
import { SaviyntRunKind } from '../enums/saviynt-run-kind.enum';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import type { SaviyntData } from '../interfaces/saviynt-data.interface';
import type { SaviyntRun } from '../interfaces/saviynt-run.interface';

const FINDING: Record<SaviyntFindingKind, { text: TranslationKey; outcome: TranslationKey; tone: UiTone }> = {
  [SaviyntFindingKind.NotInSaviynt]: { text: 'saviynt.finding.notInSaviynt', outcome: 'saviynt.outcome.suspended', tone: UiTone.Danger },
  [SaviyntFindingKind.Added]: { text: 'saviynt.finding.added', outcome: 'saviynt.outcome.added', tone: UiTone.Success },
  [SaviyntFindingKind.EndDateChanged]: { text: 'saviynt.finding.endDateChanged', outcome: 'saviynt.outcome.updated', tone: UiTone.Info },
};

const RUN_KIND: Record<SaviyntRunKind, TranslationKey> = {
  [SaviyntRunKind.Sync]: 'saviynt.kind.sync',
  [SaviyntRunKind.Reconcile]: 'saviynt.kind.reconcile',
  [SaviyntRunKind.Birthright]: 'saviynt.kind.birthright',
};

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
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { data, sel } = useAccessStore();
  const { notify } = useToast();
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

  const roleName = (id: string): string => { const role = sel.findRole(id); return role ? local(role.name) : id; };
  const personName = (id: string): string => { const person = sel.findPerson(id); return person ? local(person.name) : id; };
  const live = initial.domains.filter((d) => d.mode === SaviyntDomainMode.Saviynt).length;

  return (
    <>
      <UiInlineAlert>{t('saviynt.note')}</UiInlineAlert>
      <div className="u-cluster">
        <UiButton icon={IconName.Rotate} onClick={syncNow}>{t('saviynt.syncNow')}</UiButton>
        <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Check} onClick={reconcileNow}>{t('saviynt.reconcileNow')}</UiButton>
      </div>

      <UiStatGrid
        label={t('saviynt.stats')}
        items={[
          { id: 'live', value: `${live} / ${initial.domains.length}`, label: t('saviynt.stat.live') },
          { id: 'assignments', value: data.assignments.filter((a) => a.source === AssignmentSource.Saviynt).length, label: t('saviynt.stat.assignments') },
          { id: 'birthright', value: initial.birthright.filter((b) => b.status === BirthrightStatus.Published).length, label: t('saviynt.stat.birthright') },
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

      <UiSection card icon={IconName.Check} title={t('saviynt.findings')} lead={t('saviynt.findingsLead')}>
        {initial.findings.length === 0 ? (
          <UiEmptyState icon={IconName.Check} text={t('saviynt.noFindings')} />
        ) : (
          <UiRowList
            rows={initial.findings.map((f) => ({
              id: f.id,
              icon: IconName.User,
              title: `${personName(f.personId)} · ${roleName(f.roleId)}`,
              meta: t(FINDING[f.kind].text),
              end: <UiBadge tone={FINDING[f.kind].tone}>{t(FINDING[f.kind].outcome)}</UiBadge>,
            }))}
          />
        )}
      </UiSection>

      <UiSection card icon={IconName.Users} title={t('saviynt.birthright')} lead={t('saviynt.birthrightLead')}>
        <UiRowList
          rows={initial.birthright.map((b) => {
            const published = b.status === BirthrightStatus.Published;
            return {
              id: b.id,
              title: `${local(b.title)} · ${local(b.orgUnit)}`,
              meta: <>{b.roles.map((r) => <UiTag key={r}>{roleName(r)}</UiTag>)}</>,
              end: <UiBadge tone={published ? UiTone.Success : UiTone.Warning}>{published ? t('saviynt.published', { date: formatDate(b.date) }) : t('saviynt.waiting')}</UiBadge>,
            };
          })}
        />
      </UiSection>

      <UiSection title={t('saviynt.runs')} icon={IconName.Clock}>
        <DataTable<SaviyntRun>
          caption={t('saviynt.runs')}
          rows={runs}
          rowKey={(r) => r.id}
          columns={[
            { id: 'at', header: t('saviynt.run.at'), rowHeader: true, dateValue: (r) => r.at, cell: (r) => formatDateTime(r.at) },
            { id: 'kind', primary: true, header: t('saviynt.run.kind'), cell: (r) => t(RUN_KIND[r.kind]) },
            { id: 'received', header: t('saviynt.run.received'), sortValue: (r) => r.received, cell: (r) => r.received },
            { id: 'changed', header: t('saviynt.run.changed'), sortValue: (r) => r.changed, cell: (r) => r.changed },
            { id: 'result', header: t('saviynt.run.result'), cell: (r) => <UiBadge tone={r.ok ? UiTone.Success : UiTone.Danger}>{t(r.ok ? 'saviynt.run.ok' : 'saviynt.run.failed')}</UiBadge> },
          ]}
        />
      </UiSection>
    </>
  );
}
