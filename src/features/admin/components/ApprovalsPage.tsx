import { useState } from 'react';
import { Link } from 'react-router';
import { APPROVAL_KIND_LABEL, APPROVAL_STATUS_LABEL, APPROVAL_STATUS_TONE, DOMAIN_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { currentStep } from '../../../core/data/services/approval-rules.service';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiConfirmDialog, UiConfirmTone, UiEmptyState, UiTabs, UiTone, useToast, type UiTab } from '../../../shared/ui';
import { InboxFilter } from '../enums/inbox-filter.enum';
import { useApprovalAccess } from '../hooks/use-approval-access.hook';
import { useApprovalText } from '../hooks/use-approval-text.hook';

const DAY_MS = 86_400_000;

/** Wireframe B-07: one queue for every item that needs a person's approval (B.5). Saviynt requests are not here. */
export function ApprovalsPage() {
  const { t, local, formatDate } = useI18n();
  const { approvals, sel } = useAccessStore();
  const { can } = usePermission();
  const access = useApprovalAccess();
  const { personName, stepLabel } = useApprovalText();
  const { withdraw } = useApprovalActions();
  const { notify } = useToast();
  const me = access.person?.id;

  const decides = can(PageKey.AdminApprovals, ActionType.Approve);
  const visible = approvals.filter(access.inScope);
  const forMe = visible.filter(access.canDecide);
  const mine = approvals.filter((a) => a.submittedBy === me);
  const tabs: UiTab<InboxFilter>[] = [
    ...(decides ? [{ value: InboxFilter.ForMe, label: t('approvals.tab.forMe', { count: forMe.length }), icon: IconName.Inbox }] : []),
    ...(mine.length || can(PageKey.AdminApprovals, ActionType.Withdraw) ? [{ value: InboxFilter.Mine, label: t('approvals.tab.mine', { count: mine.length }), icon: IconName.Send }] : []),
    { value: InboxFilter.All, label: t('approvals.tab.all', { count: visible.length }), icon: IconName.List },
  ];
  const [tab, setTab] = useState<InboxFilter>(tabs[0]?.value ?? InboxFilter.All);
  const [withdrawing, setWithdrawing] = useState<Approval | null>(null);
  const rows = tab === InboxFilter.ForMe ? forMe : tab === InboxFilter.Mine ? mine : visible;

  const daysWaiting = (a: Approval): number => Math.max(0, Math.floor((Date.parse(sel.today) - Date.parse(a.submittedAt)) / DAY_MS));
  const next = (a: Approval): string => {
    const step = currentStep(a);
    return step ? stepLabel(step) : t(APPROVAL_STATUS_LABEL[a.status]);
  };

  const confirmWithdraw = (): void => {
    if (!withdrawing) return;
    withdraw(withdrawing.id);
    notify(t('approvals.withdrawn', { title: local(withdrawing.title) }), UiTone.Info);
    setWithdrawing(null);
  };

  return (
    <Page title={t('approvals.title')} lead={t('approvals.lead2')} source="Wireframe B-07">
      <UiTabs label={t('approvals.tabs')} tabs={tabs} value={tab} onChange={setTab}>
        {rows.length === 0 ? (
          <UiEmptyState icon={IconName.Inbox} text={t(tab === InboxFilter.ForMe ? 'approvals.empty.forMe' : 'approvals.empty')} />
        ) : (
          <DataTable<Approval>
            caption={t('approvals.title')}
            rows={rows}
            rowKey={(a) => a.id}
            exportName={`approvals-${tab}`}
            columns={[
              {
                id: 'item',
                header: t('approvals.col.item'),
                rowHeader: true,
                primary: true,
                cell: (a) => (
                  <>
                    <Link to={routeTo(RoutePath.Approval, { id: a.id })}>{local(a.title)}</Link>
                    <span className="u-muted"> · <span dir="ltr">{a.id}</span></span>
                  </>
                ),
              },
              { id: 'kind', header: t('approvals.col.kind'), cell: (a) => t(APPROVAL_KIND_LABEL[a.kind]) },
              { id: 'domain', header: t('approvals.col.domain'), cell: (a) => t(DOMAIN_LABEL[a.domain]) },
              { id: 'maker', header: t('approvals.col.maker'), cell: (a) => personName(a.submittedBy) },
              {
                id: 'risk',
                header: t('approvals.col.risk'),
                cell: (a) => <UiBadge tone={SENSITIVITY_TONE[a.risk]}>{t(SENSITIVITY_LABEL[a.risk])}</UiBadge>,
                sortValue: (a) => ['low', 'medium', 'high'].indexOf(a.risk),
              },
              {
                id: 'submitted',
                header: t('approvals.col.submitted'),
                cell: (a) => formatDate(a.submittedAt),
                dateValue: (a) => a.submittedAt,
                sortValue: (a) => a.submittedAt,
              },
              {
                id: 'waiting',
                header: t('approvals.col.waiting'),
                cell: (a) => (a.status === ApprovalStatus.Waiting ? t('approvals.days', { count: daysWaiting(a) }) : '—'),
                sortValue: (a) => (a.status === ApprovalStatus.Waiting ? daysWaiting(a) : -1),
              },
              { id: 'next', header: t('approvals.col.next'), cell: next },
              { id: 'status', header: t('approvals.col.status'), cell: (a) => <UiBadge tone={APPROVAL_STATUS_TONE[a.status]}>{t(APPROVAL_STATUS_LABEL[a.status])}</UiBadge> },
              ...(tab === InboxFilter.Mine
                ? [
                    {
                      id: 'actions',
                      header: t('approvals.col.actions'),
                      unsortable: true,
                      cell: (a: Approval) =>
                        access.canWithdraw(a) ? (
                          <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.ArrowStart} onClick={() => setWithdrawing(a)}>
                            {t('approvals.withdraw')}
                          </UiButton>
                        ) : null,
                    },
                  ]
                : []),
            ]}
          />
        )}
      </UiTabs>

      <UiConfirmDialog
        open={withdrawing !== null}
        title={t('approvals.withdraw.title')}
        message={t('approvals.withdraw.text')}
        confirmLabel={t('approvals.withdraw')}
        cancelLabel={t('common.cancel')}
        confirmIcon={IconName.ArrowStart}
        tone={UiConfirmTone.Warning}
        onConfirm={confirmWithdraw}
        onCancel={() => setWithdrawing(null)}
      >
        {withdrawing && <strong>{local(withdrawing.title)}</strong>}
      </UiConfirmDialog>
    </Page>
  );
}
