import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import type { AuditEvent } from '../../../core/data/interfaces/audit-event.interface';
import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { addDays } from '../../../core/data/utils/add-days.util';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiSection, UiTable, UiTag, UiTone } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { ESCALATION_DAYS } from '../constants/review-escalation.constants';
import { CONFLICT_EXCEPTIONS, CONFLICT_RULE_META, REVIEW_CAMPAIGNS, SAVIYNT_SOD_REFUSALS } from '../constants/controls-sample.constants';

type ExceptionRow = (typeof CONFLICT_EXCEPTIONS)[number];
type RefusalRow = (typeof SAVIYNT_SOD_REFUSALS)[number];
type CampaignRow = (typeof REVIEW_CAMPAIGNS)[number];
type HistoryRow = { id: string; at: string; what: string; subject: string; by: string; approvedBy: string | null };

const CHANGE_KINDS = new Set<AuditKind>([
  AuditKind.IdentityJoined, AuditKind.IdentityMoved, AuditKind.IdentityLeft, AuditKind.AssignmentRemoved, AuditKind.AssignmentGranted,
  AuditKind.InterimAssignmentApproved, AuditKind.RegistrationPublished, AuditKind.SaviyntCutover, AuditKind.AccessSuspended, AuditKind.AccessEnded,
]);

/**
 * Controls (FRS UM-FR-048, UM-FR-050; SRS-SS-AUTHZ AS-RPT-02; IAM AC-05): conflict rules with their owner, version and
 * exceptions; requests Saviynt refused for a conflict; access review campaigns and their results; one history of
 * assignment and registration changes with who approved each.
 */
export function ReportControlsTab({ canExport }: { canExport: boolean }) {
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { data, sel, audit, approvals } = useAccessStore();
  const person = (id: string | null): string => { if (!id) return '—'; const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const role = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };
  const rule = (id: string): string => { const c = data.conflicts.find((x) => x.id === id); return c ? local(c.name) : id; };

  const decided = approvals.filter((a: Approval) => (a.kind === ApprovalKind.InterimAssignment || a.kind === ApprovalKind.Registration) && a.status === ApprovalStatus.Approved);
  const history: HistoryRow[] = [
    ...audit.filter((e: AuditEvent) => CHANGE_KINDS.has(e.kind)).map((e) => ({ id: e.id, at: e.at, what: e.kind, subject: e.subject, by: e.actorId, approvedBy: null })),
    ...data.assignments.filter((x) => x.approvedBy).map((x) => ({ id: x.id, at: `${x.start}T00:00:00+04:00`, what: `Assignment.${x.source}`, subject: `${person(x.personId)} · ${role(x.roleId)}`, by: x.source === 'interim' ? '' : 'Saviynt', approvedBy: x.approvedBy ?? null })),
    ...decided.map((a) => ({ id: a.id, at: a.history[a.history.length - 1]?.at ?? a.submittedAt, what: a.kind, subject: local(a.title), by: a.submittedBy, approvedBy: a.decidedBy })),
  ].sort((x, y) => y.at.localeCompare(x.at));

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
            { id: 'pair', header: t('controls.col.pair'), cell: (c) => <><UiTag>{c.first}</UiTag> + <UiTag>{c.second}</UiTag></> },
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
            // FRS-UDP-UM V1.0 UM-FR-051: an assignment left without decision at the end of a campaign is escalated to the domain owner with a deadline.
            { id: 'escalation', header: t('controls.col.escalation'), cell: (c) => (c.open === 0 ? '—' : t('controls.escalation', { count: c.open, date: formatDate(addDays(c.due, ESCALATION_DAYS)) })) },
          ]}
        />
      </UiSection>

      <UiSection card icon={IconName.Clock} title={t('controls.history.title')} lead={t('controls.history.lead')}>
        {history.length === 0 ? <p>{t('controls.history.none')}</p> : (
          <UiTable<HistoryRow>
            caption={t('controls.history.title')}
            rows={history}
            rowKey={(h) => h.id}
            exportName={canExport ? t('controls.history.title') : undefined}
            columns={[
              { id: 'at', header: t('controls.col.at'), cell: (h) => formatDateTime(h.at) },
              { id: 'what', header: t('controls.col.what'), cell: (h) => <UiTag>{h.what}</UiTag> },
              { id: 'subject', header: t('controls.col.subject'), rowHeader: true, primary: true, cell: (h) => h.subject },
              { id: 'by', header: t('controls.col.by'), cell: (h) => person(h.by) },
              { id: 'approved', header: t('controls.col.approvedBy'), cell: (h) => person(h.approvedBy) },
            ]}
          />
        )}
      </UiSection>
    </div>
  );
}
