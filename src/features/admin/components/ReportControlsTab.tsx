import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiSection, UiTable, UiTag, UiTone } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { CONFLICT_EXCEPTIONS, CONFLICT_RULE_META, REVIEW_CAMPAIGNS, SAVIYNT_SOD_REFUSALS } from '../constants/controls-sample.constants';

type ExceptionRow = (typeof CONFLICT_EXCEPTIONS)[number];
type RefusalRow = (typeof SAVIYNT_SOD_REFUSALS)[number];
type CampaignRow = (typeof REVIEW_CAMPAIGNS)[number];

/**
 * Controls (FRS UM-FR-048, UM-FR-050; SRS-SS-AUTHZ AS-RPT-02; IAM AC-05): conflict rules with their owner, version and
 * exceptions; requests Saviynt refused for a conflict; access review campaigns and their results.
 */
export function ReportControlsTab({ canExport }: { canExport: boolean }) {
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { data, sel } = useAccessStore();
  const person = (id: string | null): string => { if (!id) return '—'; const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const role = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };
  const perm = (key: string): string => local(sel.findPermission(key)?.name ?? { en: key, ar: key });
  const rule = (id: string): string => { const c = data.conflicts.find((x) => x.id === id); return c ? local(c.name) : id; };


  return (
    <div className="u-stack">
      <UiSection card icon={IconName.Shield} title={t('controls.rules.title')} lead={t('controls.rules.lead')}>
        <UiTable<ConflictRule>
          caption={t('controls.rules.title')}
          rows={data.conflicts}
          rowKey={(c) => c.id}
          exportName={canExport ? t('controls.rules.title') : undefined}
          columns={[
            { id: 'id', header: t('controls.col.rule'), rowHeader: true, primary: true, cell: (c) => <><UiTag>{c.id}</UiTag> {local(c.name)}</> },
            { id: 'pair', header: t('controls.col.pair'), cell: (c) => `${perm(c.first)} + ${perm(c.second)}` },
            { id: 'owner', header: t('controls.col.owner'), cell: (c) => person(CONFLICT_RULE_META[c.id]?.ownerId ?? null) },
            { id: 'version', header: t('controls.col.version'), cell: (c) => { const m = CONFLICT_RULE_META[c.id]; return m ? t('controls.version', { v: m.version, date: formatDate(m.approvedAt) }) : '—'; } },
          ]}
        />
        <AidLabel kind={AidKind.Sample} text={t('controls.sample')} />
        <UiTable<ExceptionRow>
          caption={t('controls.exceptions.title')}
          rows={CONFLICT_EXCEPTIONS}
          rowKey={(x) => x.id}
          columns={[
            { id: 'who', header: t('controls.col.person'), rowHeader: true, primary: true, cell: (x) => person(x.personId) },
            { id: 'rule', header: t('controls.col.rule'), cell: (x) => rule(x.ruleId) },
            { id: 'reason', header: t('controls.col.reason'), cell: (x) => local(x.reason) },
            { id: 'by', header: t('controls.col.approvedBy'), cell: (x) => person(x.approvedBy) },
            { id: 'until', header: t('controls.col.until'), cell: (x) => <UiBadge tone={x.until < sel.today ? UiTone.Neutral : UiTone.Warning}>{formatDate(x.until)}</UiBadge> },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.XCircle} title={t('controls.refusals.title')} lead={t('controls.refusals.lead')}>
        <UiTable<RefusalRow>
          caption={t('controls.refusals.title')}
          rows={SAVIYNT_SOD_REFUSALS}
          rowKey={(r) => r.id}
          columns={[
            { id: 'at', header: t('controls.col.at'), cell: (r) => formatDateTime(r.at) },
            { id: 'who', header: t('controls.col.person'), rowHeader: true, primary: true, cell: (r) => person(r.personId) },
            { id: 'req', header: t('controls.col.requested'), cell: (r) => role(r.requested) },
            { id: 'held', header: t('controls.col.held'), cell: (r) => role(r.held) },
            { id: 'rule', header: t('controls.col.rule'), cell: (r) => rule(r.ruleId) },
            { id: 'ref', header: t('controls.col.ref'), cell: (r) => <UiTag>{r.id}</UiTag> },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.Users} title={t('controls.campaigns.title')} lead={t('controls.campaigns.lead')}>
        <UiTable<CampaignRow>
          caption={t('controls.campaigns.title')}
          rows={REVIEW_CAMPAIGNS}
          rowKey={(c) => c.id}
          exportName={canExport ? t('controls.campaigns.title') : undefined}
          columns={[
            { id: 'name', header: t('controls.col.campaign'), rowHeader: true, primary: true, cell: (c) => local(c.name) },
            { id: 'rev', header: t('controls.col.reviewer'), cell: (c) => person(c.reviewerId) },
            { id: 'due', header: t('controls.col.due'), cell: (c) => formatDate(c.due) },
            { id: 'res', header: t('controls.col.results'), cell: (c) => t('controls.results', { kept: c.kept, removed: c.removed, open: c.open, total: c.total }) },
            { id: 'state', header: t('controls.col.state'), cell: (c) => (c.open === 0 ? <UiBadge tone={UiTone.Success}>{t('controls.done')}</UiBadge> : <UiBadge tone={UiTone.Warning}>{t('controls.open')}</UiBadge>) },
            // FRS-UDP-UM V1.0 UM-FR-050: an assignment left without decision at the end of a campaign is escalated to the domain owner with a deadline.
            { id: 'escalation', header: t('controls.col.escalation'), cell: (c) => (c.open === 0 ? '—' : t('controls.escalation', { count: c.open })) },
          ]}
        />
      </UiSection>

    </div>
  );
}
