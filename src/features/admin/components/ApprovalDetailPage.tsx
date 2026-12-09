import { useState } from 'react';
import { useParams } from 'react-router';
import { useAppearance } from '../../../core/appearance/providers/AppearanceProvider';
import { SoundCue } from '../../../core/appearance/enums/sound-cue.enum';
import { APPROVAL_KIND_LABEL, APPROVAL_STATUS_LABEL, APPROVAL_STATUS_TONE, DOMAIN_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { currentStep } from '../../../core/data/services/approval-rules.service';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { Page, PageSplit } from '../../layout/components/Page';
import {
  IconName,
  UiBadge,
  UiButton,
  UiButtonVariant,
  UiDialog,
  UiDialogPlacement,
  UiEmptyState,
  UiInlineAlert,
  UiKeyValue,
  UiRowList,
  UiSection,
  UiTextarea,
  UiTone,
  useToast,
} from '../../../shared/ui';
import { APPROVAL_DIFF_MARK } from '../constants/approval-diff-tone.constants';
import { APPROVAL_EFFECT } from '../constants/approval-effect.constants';
import { APPROVAL_EVENT_LABEL } from '../constants/approval-event-label.constants';
import { ApprovalDecision } from '../enums/approval-decision.enum';
import { useApprovalAccess } from '../hooks/use-approval-access.hook';
import { useApprovalText } from '../hooks/use-approval-text.hook';
import type { Check } from '../interfaces/check.interface';
import type { RoleDiffLine } from '../interfaces/role-diff-line.interface';
import { approvalSubjectLink } from '../utils/approval-subject-link.util';
import { analyzeRole } from '../utils/role-analysis.util';
import { roleChecks } from '../utils/role-checks.util';
import { roleDiff } from '../utils/role-diff.util';
import { roleHolders } from '../utils/role-holders.util';
import { ApprovalPath } from './ApprovalPath';

/** Wireframe B-08: everything an approver needs to decide, on one page. */
export function ApprovalDetailPage() {
  const { t, local, formatDateTime } = useI18n();
  const { id } = useParams();
  const { approvals, data, sel } = useAccessStore();
  const access = useApprovalAccess();
  const actions = useApprovalActions();
  const { personName, stepLabel } = useApprovalText();
  const { notify } = useToast();
  const { cue } = useAppearance();
  const [decision, setDecision] = useState<ApprovalDecision | null>(null);
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState(false);

  const approval = approvals.find((a) => a.id === id);
  if (!approval || !access.inScope(approval)) {
    return <Page title={t('common.notFound')}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }

  // Role items: the role as submitted and the published version it replaces.
  const isRole = approval.kind === ApprovalKind.RoleChange;
  const after = isRole ? (approval.snapshot?.after ?? sel.findRole(approval.subjectId)) : undefined;
  const before = isRole ? (approval.snapshot ? approval.snapshot.before : after?.baseId ? (sel.findRole(after.baseId) ?? null) : null) : null;
  const retire = approval.snapshot?.retire ?? false;
  const analysis = after ? analyzeRole(after, data) : null;
  const holders = after ? roleHolders(after, data, sel.today) : null;

  const diff: RoleDiffLine[] = retire && after
    ? [{ id: 'retire', change: DiffChange.Removed, text: t('approval.diffRole.retire', { name: local(after.name) }) }]
    : after
      ? roleDiff(before, after, data, t, local)
      : approval.diff.map((d, i) => ({ id: `d${i}`, change: d.change, text: local(d.text) }));
  const checks: Check[] = [
    ...(after && analysis && !retire ? roleChecks(after, analysis, t, local) : []),
    ...approval.checks.map((c) => ({ id: c.id, ok: c.ok, text: local(c.text) })),
    { id: 'maker-checker', ok: true, text: t('approval.check.makerChecker') },
  ];
  const affected = approval.peopleAffected ?? holders?.total ?? null;
  // Other kinds: the summary lines head the list, and the lead says whether it compares with a published version.
  const subjectLink = approvalSubjectLink(approval);
  const allNew = !isRole && diff.every((d) => d.change === DiffChange.Added);
  const summaryLines = !isRole && diff.length > 0 ? approval.changes : [];
  const step = currentStep(approval);
  const canDecide = access.canDecide(approval);
  const isMaker = approval.submittedBy === access.person?.id;
  const needsNote = decision === ApprovalDecision.RequestChanges || decision === ApprovalDecision.Reject;
  const noteError = touched && needsNote && !note.trim() ? t('approval.comment.required') : null;

  const open = (d: ApprovalDecision): void => {
    setDecision(d);
    setNote('');
    setTouched(false);
  };
  const close = (): void => setDecision(null);

  const confirm = (): void => {
    setTouched(true);
    if (!decision) return;
    if (needsNote && !note.trim()) {
      cue(SoundCue.Error);
      return;
    }
    const title = local(approval.title);
    if (decision === ApprovalDecision.Approve) {
      actions.approve(approval.id, note);
      const last = approval.steps.filter((s) => !s.decidedBy).length <= 1;
      cue(SoundCue.Success);
      notify(t(last ? 'approval.done.published' : 'approval.done.stepApproved', { title }), UiTone.Success);
    } else if (decision === ApprovalDecision.RequestChanges) {
      actions.requestChanges(approval.id, note);
      cue(SoundCue.Tick);
      notify(t('approval.done.changesRequested', { title }), UiTone.Info);
    } else {
      actions.reject(approval.id, note);
      cue(SoundCue.Tick);
      notify(t('approval.done.rejected2', { title }), UiTone.Info);
    }
    setDecision(null);
  };

  const withdraw = (): void => {
    actions.withdraw(approval.id);
    notify(t('approvals.withdrawn', { title: local(approval.title) }), UiTone.Info);
  };

  const dialogTitle =
    decision === ApprovalDecision.Approve ? 'approval.dialog.approve' : decision === ApprovalDecision.RequestChanges ? 'approval.dialog.requestChanges' : 'approval.dialog.reject';
  const dialogText =
    decision === ApprovalDecision.Approve
      ? step && approval.steps.filter((s) => !s.decidedBy).length > 1
        ? 'approval.dialog.approve.next'
        : 'approval.dialog.approve.last'
      : decision === ApprovalDecision.RequestChanges
        ? 'approval.dialog.requestChanges.text'
        : 'approval.dialog.reject.text';

  return (
    <Page
      title={local(approval.title)}
      lead={`${t(APPROVAL_KIND_LABEL[approval.kind])} · ${t(DOMAIN_LABEL[approval.domain])} · ${approval.id}`}
      source="Wireframe B-08"
      actions={<UiBadge tone={APPROVAL_STATUS_TONE[approval.status]}>{t(APPROVAL_STATUS_LABEL[approval.status])}</UiBadge>}
    >
      {approval.status === ApprovalStatus.Waiting && (
        <div className="u-stack">
          {canDecide && <UiInlineAlert tone={UiTone.Info} icon={IconName.Inbox}>{t('approval.yourTurn', { step: step ? stepLabel(step) : '' })}</UiInlineAlert>}
          {isMaker && <UiInlineAlert tone={UiTone.Info} icon={IconName.Lock}>{t('approval.blocked.maker')}</UiInlineAlert>}
          {!canDecide && !isMaker && step && <UiInlineAlert tone={UiTone.Neutral}>{t('approval.waitingFor', { step: stepLabel(step) })}</UiInlineAlert>}
          {(canDecide || access.canWithdraw(approval)) && (
            <div className="u-cluster">
              {canDecide && <UiButton icon={IconName.Check} onClick={() => open(ApprovalDecision.Approve)}>{t('approval.approve')}</UiButton>}
              {access.canRequestChanges(approval) && (
                <UiButton icon={IconName.Edit} variant={UiButtonVariant.Secondary} onClick={() => open(ApprovalDecision.RequestChanges)}>{t('approval.requestChanges')}</UiButton>
              )}
              {access.canReject(approval) && (
                <UiButton icon={IconName.Close} variant={UiButtonVariant.Danger} onClick={() => open(ApprovalDecision.Reject)}>{t('approval.reject')}</UiButton>
              )}
              {access.canWithdraw(approval) && (
                <UiButton icon={IconName.ArrowStart} variant={UiButtonVariant.Secondary} onClick={withdraw}>{t('approvals.withdraw')}</UiButton>
              )}
            </div>
          )}
        </div>
      )}

      <PageSplit>
        <div className="u-stack">
          <UiSection title={t('approval.path')} icon={IconName.Users} card>
            <ApprovalPath approval={approval} />
          </UiSection>
          <UiSection title={t('approval.facts')} icon={IconName.Shield} card>
            <UiKeyValue
              items={[
                { id: 'risk', label: t('approval.risk'), value: <UiBadge tone={SENSITIVITY_TONE[approval.risk]}>{t(SENSITIVITY_LABEL[approval.risk])}</UiBadge> },
                { id: 'affected', label: t('approval.affected'), value: affected === null ? t('approval.affected.unknown') : t('approval.affected.count', { count: affected }) },
                { id: 'maker', label: t('approval.maker'), value: `${personName(approval.submittedBy)} · ${formatDateTime(approval.submittedAt)}` },
                { id: 'publish', label: t('approval.onPublish'), value: approval.summary ? local(approval.summary) : t(APPROVAL_EFFECT[approval.kind]) },
              ]}
            />
          </UiSection>
          <UiSection title={t('approval.history')} icon={IconName.Clock} card>
            <UiRowList
              rows={approval.history.map((h, i) => ({
                id: `${i}`,
                title: `${t(APPROVAL_EVENT_LABEL[h.kind])} · ${personName(h.actorId)}`,
                meta: (
                  <>
                    {formatDateTime(h.at)}
                    {h.note && <> · «{local(h.note)}»</>}
                  </>
                ),
              }))}
            />
          </UiSection>
        </div>

        <div className="u-stack">
          <UiSection title={t('approval.changes')} lead={t(isRole ? (before ? 'approval.changes.leadDiff' : 'approval.changes.leadNew') : allNew ? 'approval.changes.leadNew' : 'approval.changes.leadDiff')} icon={IconName.Layers} card>
            {summaryLines.length > 0 && <UiRowList rows={summaryLines.map((c, i) => ({ id: `s${i}`, icon: IconName.Info, title: local(c) }))} />}
            {diff.length === 0 ? (
              <UiRowList rows={approval.changes.map((c, i) => ({ id: `c${i}`, title: local(c) }))} />
            ) : (
              <UiRowList rows={diff.map((d) => ({ id: d.id, title: d.text, start: <UiBadge tone={APPROVAL_DIFF_MARK[d.change].tone}>{t(APPROVAL_DIFF_MARK[d.change].label)}</UiBadge> }))} />
            )}
            {after && (
              <p>
                <UiButton to={routeTo(RoutePath.Role, { id: after.id })} variant={UiButtonVariant.Secondary} icon={IconName.ArrowEnd}>
                  {t('approval.openRole')}
                </UiButton>
              </p>
            )}
            {subjectLink && (
              <p>
                <UiButton to={subjectLink} variant={UiButtonVariant.Secondary} icon={IconName.ArrowEnd}>{t('wiring.openItem')}</UiButton>
              </p>
            )}
          </UiSection>
          <UiSection title={t('approval.checks')} icon={IconName.CheckCircle} card>
            <UiRowList
              rows={checks.map((c) => ({
                id: c.id,
                title: c.text,
                start: <UiBadge tone={c.ok ? UiTone.Success : UiTone.Warning}>{t(c.ok ? 'approval.check.ok' : 'approval.check.attention')}</UiBadge>,
              }))}
            />
          </UiSection>
        </div>
      </PageSplit>

      <UiDialog
        open={decision !== null}
        onClose={close}
        placement={UiDialogPlacement.Center}
        title={t(dialogTitle)}
        subtitle={t(dialogText)}
        footer={
          <>
            <UiButton variant={UiButtonVariant.Secondary} onClick={close}>{t('common.cancel')}</UiButton>
            <UiButton
              icon={decision === ApprovalDecision.Approve ? IconName.Check : decision === ApprovalDecision.Reject ? IconName.Close : IconName.Edit}
              variant={decision === ApprovalDecision.Reject ? UiButtonVariant.Danger : undefined}
              onClick={confirm}
            >
              {t(decision === ApprovalDecision.Approve ? 'approval.approve' : decision === ApprovalDecision.Reject ? 'approval.reject' : 'approval.requestChanges')}
            </UiButton>
          </>
        }
      >
        <p><strong>{local(approval.title)}</strong></p>
        <UiTextarea
          label={t(needsNote ? 'approval.comment' : 'approval.commentOptional')} placeholder={t('ph.approvalComment')}
          value={note}
          onChange={setNote}
          error={noteError}
          hint={needsNote ? t('approval.comment.hint') : undefined}
          rows={3}
        />
      </UiDialog>
    </Page>
  );
}
