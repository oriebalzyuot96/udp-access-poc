import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import type { Delegation } from '../../../core/data/interfaces/delegation.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiInlineAlert, UiPageSkeleton, UiSection, UiTable, UiTone } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { ALTERNATIVE_ROUTES, LEGACY_RECONCILIATION } from '../constants/external-report.constants';
import { useLegacyApps } from '../hooks/use-legacy-apps.hook';
import type { AlternativeRouteRow } from '../interfaces/alternative-route-row.interface';
import type { LegacyReconciliationRow } from '../interfaces/legacy-reconciliation-row.interface';

const SIGNATORY_ROLE = 'r-est-signatory';

/**
 * FRS-UDP-UM V1.0 11.5: the reports on external access. Company representation (company, signatory, representative,
 * capacity, status, expiry); legacy migration reconciliation (linked, conflicting, assisted, excluded, unresolved) with the
 * cut-over gate of 10.6; alternative identity routes (population, authorization reference, expiry); corporate access
 * revocations (relationship, effective time, propagation outcome).
 */
export function ReportExternalTab({ canExport }: { canExport: boolean }) {
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { data, sel, audit } = useAccessStore();
  const legacy = useLegacyApps();
  if (!legacy) return <UiPageSkeleton label={t('loader.page')} />;

  const name = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const company = (id: string): string => { const e = sel.findEstablishment(id); return e ? local(e.name) : id; };
  const signatoryOf = (estId: string): string => {
    const s = data.delegations.find((d) => d.establishmentId === estId && d.roleId === SIGNATORY_ROLE && d.status === DelegationStatus.Active);
    return s ? name(s.personId) : '—';
  };
  const appName = (v: string): string => { const a = legacy.apps.find((x) => x.udpApps === v); return a ? local(a.name) : v; };
  const ended = data.delegations.filter((d) => d.status === DelegationStatus.Ended);
  const endedEvents = audit.filter((e) => e.kind === AuditKind.DelegationEnded);
  const exportName = (title: string): string | undefined => (canExport ? title : undefined);

  return (
    <div className="u-stack">
      <UiSection card icon={IconName.Building} title={t('extReport.rep.title')} lead={t('extReport.rep.lead')}>
        <UiTable<Delegation>
          caption={t('extReport.rep.title')}
          rows={data.delegations}
          rowKey={(d) => d.id}
          exportName={exportName(t('extReport.rep.title'))}
          columns={[
            { id: 'company', header: t('extReport.col.company'), rowHeader: true, primary: true, cell: (d) => company(d.establishmentId) },
            { id: 'signatory', header: t('extReport.col.signatory'), cell: (d) => signatoryOf(d.establishmentId) },
            { id: 'who', header: t('extReport.col.representative'), cell: (d) => name(d.personId) },
            { id: 'capacity', header: t('extReport.col.capacity'), cell: (d) => local(d.capacity) },
            { id: 'status', header: t('extReport.col.status'), cell: (d) => <UiBadge tone={d.status === DelegationStatus.Active ? UiTone.Success : UiTone.Neutral}>{t(d.status === DelegationStatus.Active ? 'extReport.active' : 'extReport.ended')}</UiBadge> },
            { id: 'until', header: t('extReport.col.until'), cell: (d) => formatDate(d.validUntil) },
            { id: 'case', header: t('extReport.col.reference'), cell: (d) => d.caseRef ?? '—' },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.Key} title={t('extReport.legacy.title')} lead={t('extReport.legacy.lead')}>
        <AidLabel kind={AidKind.Sample} text={t('extReport.sample')} />
        <UiTable<LegacyReconciliationRow>
          caption={t('extReport.legacy.title')}
          rows={LEGACY_RECONCILIATION}
          rowKey={(r) => r.udpApps}
          exportName={exportName(t('extReport.legacy.title'))}
          columns={[
            { id: 'app', header: t('accounts.col.app'), rowHeader: true, primary: true, cell: (r) => appName(r.udpApps) },
            { id: 'linked', header: t('extReport.col.linked'), cell: (r) => String(r.linked) },
            { id: 'conflicting', header: t('extReport.col.conflicting'), cell: (r) => String(r.conflicting) },
            { id: 'assisted', header: t('extReport.col.assisted'), cell: (r) => String(r.assisted) },
            { id: 'excluded', header: t('extReport.col.excluded'), cell: (r) => String(r.excluded) },
            { id: 'unresolved', header: t('extReport.col.unresolved'), cell: (r) => String(r.unresolved) },
            { id: 'shared', header: t('extReport.col.shared'), cell: (r) => String(r.shared) },
            {
              id: 'gate', header: t('extReport.col.gate'),
              cell: (r) => r.critical > 0 || r.shared > 0
                ? <UiBadge tone={UiTone.Danger}>{t('extReport.gate.blocked', { count: r.critical + r.shared })}</UiBadge>
                : r.unresolved > 0 && r.linked === 0 ? <UiBadge>{t('extReport.gate.notStarted')}</UiBadge> : <UiBadge tone={UiTone.Success}>{t('extReport.gate.ok')}</UiBadge>,
            },
          ]}
        />
        <UiInlineAlert>{t('extReport.legacy.note')}</UiInlineAlert>
      </UiSection>

      <UiSection card icon={IconName.Shield} title={t('extReport.routes.title')} lead={t('extReport.routes.lead')}>
        <AidLabel kind={AidKind.Sample} text={t('extReport.sample')} />
        <UiTable<AlternativeRouteRow>
          caption={t('extReport.routes.title')}
          rows={ALTERNATIVE_ROUTES}
          rowKey={(r) => r.id}
          exportName={exportName(t('extReport.routes.title'))}
          columns={[
            { id: 'population', header: t('extReport.col.population'), rowHeader: true, primary: true, cell: (r) => t(r.population) },
            { id: 'reference', header: t('extReport.col.authorization'), cell: (r) => <bdi dir="ltr">{r.reference}</bdi> },
            { id: 'users', header: t('extReport.col.users'), cell: (r) => String(r.users) },
            { id: 'until', header: t('extReport.col.expiry'), cell: (r) => formatDate(r.until) },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.XCircle} title={t('extReport.revoked.title')} lead={t('extReport.revoked.lead')}>
        <UiTable<Delegation>
          caption={t('extReport.revoked.title')}
          rows={ended}
          rowKey={(d) => d.id}
          exportName={exportName(t('extReport.revoked.title'))}
          columns={[
            { id: 'rel', header: t('extReport.col.relationship'), rowHeader: true, primary: true, cell: (d) => `${name(d.personId)} · ${company(d.establishmentId)}` },
            { id: 'ref', header: t('extReport.col.reference'), cell: (d) => d.caseRef ?? d.id },
            {
              id: 'when', header: t('extReport.col.effective'),
              cell: (d) => { const e = endedEvents.find((x) => x.subject === d.id || x.subject === d.personId); return e ? formatDateTime(e.at) : formatDate(d.validUntil); },
            },
            { id: 'propagation', header: t('extReport.col.propagation'), cell: () => <UiBadge tone={UiTone.Success}>{t('extReport.propagated')}</UiBadge> },
          ]}
        />
      </UiSection>
    </div>
  );
}
