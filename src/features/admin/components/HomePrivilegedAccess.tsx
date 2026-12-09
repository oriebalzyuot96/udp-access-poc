import { useState } from 'react';
import { Link } from 'react-router';
import { ADMIN_ROLE_LABEL } from '../../../core/authz/constants/page-claims.constants';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { AdminRole } from '../../../core/authz/enums/admin-role.enum';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import type { AuditEvent } from '../../../core/data/interfaces/audit-event.interface';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiDropdown, UiEmptyState, UiInlineAlert, UiInput, UiSection, UiTable, UiTextarea, UiTone, useToast } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';

const HOURS = [1, 2, 4, 8];
const STATUS_TEXT: Record<ApprovalStatus, TranslationKey> = {
  [ApprovalStatus.Waiting]: 'pam.status.waiting',
  [ApprovalStatus.Approved]: 'pam.status.approved',
  [ApprovalStatus.Rejected]: 'pam.status.rejected',
  [ApprovalStatus.ChangesRequested]: 'pam.status.changes',
  [ApprovalStatus.Withdrawn]: 'pam.status.withdrawn',
};
const STATUS_TONE: Record<ApprovalStatus, UiTone> = {
  [ApprovalStatus.Waiting]: UiTone.Warning,
  [ApprovalStatus.Approved]: UiTone.Success,
  [ApprovalStatus.Rejected]: UiTone.Danger,
  [ApprovalStatus.ChangesRequested]: UiTone.Warning,
  [ApprovalStatus.Withdrawn]: UiTone.Neutral,
};

/**
 * FR-WF-06 / UT-03 / BR-12 / UC-11: administrators hold no standing admin role in production. They sign in with a
 * separate admin account and activate their admin role for a few hours, with a reason and a ticket, approved by
 * Information Security. UT-13: Information Security and auditors review every break-glass opening.
 */
export function HomePrivilegedAccess() {
  const { t, local, formatDateTime } = useI18n();
  const { person } = useSession();
  const { approvals, audit, sel } = useAccessStore();
  const { role } = useAdminScope();
  const { submitApproval } = useApprovalActions();
  const { notify } = useToast();
  const [hours, setHours] = useState('2');
  const [reason, setReason] = useState('');
  const [ticket, setTicket] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [reviewed, setReviewed] = useState<string[]>([]);
  if (!person || !role) return null;

  const mine = approvals.filter((a) => a.kind === ApprovalKind.PrivilegedActivation && a.submittedBy === person.id);
  const reviewsBreakGlass = role === AdminRole.InfoSec || role === AdminRole.Auditor;
  const breakGlass = audit.filter((e) => e.kind === AuditKind.EmergencyAccess);
  const roleText = t(ADMIN_ROLE_LABEL[role]);
  const adminAccount = `adm.${person.id.replace(/^p-/, '')}@adafsa.gov.ae`;
  const name = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };

  const request = (): void => {
    if (!reason.trim() || !ticket.trim()) return setError(t('pam.error'));
    const item = submitApproval({
      kind: ApprovalKind.PrivilegedActivation,
      subjectId: person.id,
      title: { en: `Activate the admin role for ${hours} h (${ticket.trim()})`, ar: `تفعيل الدور الإداري لمدة ${hours} ساعة (${ticket.trim()})` },
      domain: Domain.Platform,
      risk: Sensitivity.High,
      changes: [{ en: reason.trim(), ar: reason.trim() }],
      diff: [{ change: DiffChange.Added, text: { en: `${adminAccount}: admin role for ${hours} h, ends by itself`, ar: `${adminAccount}: الدور الإداري لمدة ${hours} ساعة، ينتهي تلقائيًا` } }],
      peopleAffected: 1,
    });
    if (item) notify(t('pam.requested', { id: item.id }), UiTone.Success);
    setReason('');
    setTicket('');
    setError(null);
  };

  return (
    <UiSection
      title={t('pam.title')}
      icon={IconName.Key}
      lead={t('pam.lead')}
      collapsible
      defaultOpen={false}
      toggleLabel={(open) => t(open ? 'common.hide' : 'common.show')}
    >
      <AidLabel kind={AidKind.Enhancement} text={t('pam.aid')} />
      <UiInlineAlert icon={IconName.Shield}>{t('pam.account', { account: adminAccount, role: roleText })}</UiInlineAlert>
      <div className="u-cluster">
        <UiDropdown label={t('pam.hours')} value={hours} onChange={setHours} options={HOURS.map((h) => ({ value: String(h), label: t('pam.hoursValue', { count: h }) }))} />
        <UiInput label={t('pam.ticket')} placeholder="INC-0000" value={ticket} onChange={setTicket} dir="ltr" />
      </div>
      <UiTextarea label={t('pam.reason')} placeholder={t('pam.reasonPlaceholder')} value={reason} onChange={setReason} rows={2} error={error} />
      <div className="u-cluster">
        <UiButton icon={IconName.Key} onClick={request}>{t('pam.request', { role: roleText })}</UiButton>
      </div>
      {mine.length === 0 ? (
        <UiEmptyState icon={IconName.Key} text={t('pam.none')} />
      ) : (
        <UiTable<Approval>
          caption={t('pam.mine')}
          rows={mine}
          rowKey={(a) => a.id}
          columns={[
            { id: 'item', header: t('pam.col.request'), rowHeader: true, primary: true, cell: (a) => <Link to={routeTo(RoutePath.Approval, { id: a.id })}>{local(a.title)}</Link> },
            { id: 'at', header: t('pam.col.at'), cell: (a) => formatDateTime(a.submittedAt) },
            { id: 'status', header: t('pam.col.status'), cell: (a) => <UiBadge tone={STATUS_TONE[a.status]}>{t(STATUS_TEXT[a.status])}</UiBadge> },
          ]}
        />
      )}

      {reviewsBreakGlass && (
        <UiTable<AuditEvent>
          caption={t('pam.breakGlass')}
          rows={breakGlass}
          rowKey={(e) => e.id}
          columns={[
            { id: 'at', header: t('pam.col.at'), rowHeader: true, cell: (e) => formatDateTime(e.at) },
            { id: 'who', header: t('pam.col.who'), primary: true, cell: (e) => name(e.actorId) },
            { id: 'ticket', header: t('pam.ticket'), cell: (e) => e.detail },
            {
              id: 'review', header: t('pam.col.review'),
              cell: (e) => reviewed.includes(e.id)
                ? <UiBadge tone={UiTone.Success}>{t('pam.reviewed')}</UiBadge>
                : <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.Check} onClick={() => setReviewed((r) => [...r, e.id])}>{t('pam.markReviewed')}</UiButton>,
            },
          ]}
        />
      )}
    </UiSection>
  );
}
