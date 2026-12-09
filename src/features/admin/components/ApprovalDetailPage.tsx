import { useCallback, useState } from 'react';
import { useParams } from 'react-router';
import { useAppearance } from '../../../core/appearance/providers/AppearanceProvider';
import { SoundCue } from '../../../core/appearance/enums/sound-cue.enum';
import { PERM_APPROVE_ROLES, useHeldPermissions } from '../../../core/authz/hooks/access.hooks';
import { APPROVAL_KIND_LABEL, APPROVAL_STATUS_LABEL, APPROVAL_STATUS_TONE, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page } from '../../layout/components/Page';
import { PageWidth } from '../../layout/enums/page-width.enum';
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
UiTone,
useToast,
} from '../../../shared/ui';
import { Decision } from '../enums/decision.enum';
import type { Check } from '../interfaces/check.interface';

/** Wireframe B-08: what changes, what the automatic checks found, and who acts next. */
export function ApprovalDetailPage() {
  const { t, local, formatDate } = useI18n();
  const { id } = useParams();
  const { person } = useSession();
  const { approvals, data, sel, dispatch } = useAccessStore();
  const held = useHeldPermissions(person);
  const { notify } = useToast();
  const { cue } = useAppearance();
  const [confirm, setConfirm] = useState<Decision | null>(null);
  const closeConfirm = useCallback(() => setConfirm(null), []);

  const approval = approvals.find((a) => a.id === id);
  if (!approval || !person) {
    return <Page title={t('common.notFound')}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }

  const role = approval.kind === ApprovalKind.RoleChange ? sel.findRole(approval.subjectId) : undefined;
  const checks: Check[] = [];
  if (role) {
    const perms = sel.rolePermissions(role);
    checks.push({ id: 'registered', ok: true, text: t('approval.check.registered', { count: perms.length }) });
    for (const c of data.conflicts) {
      if (perms.includes(c.first) && perms.includes(c.second)) {
        checks.push({ id: c.id, ok: false, text: t('approval.check.conflict', { id: c.id, rule: local(c.name) }) });
      }
    }
  }
  if (approval.kind === ApprovalKind.InterimAssignment) {
    checks.push({ id: 'interim', ok: true, text: t('approval.check.interimOn') });
    checks.push({ id: 'saviynt', ok: false, text: t('approval.check.notInSaviynt') });
  }
  checks.push({ id: 'maker-checker', ok: true, text: t('approval.check.makerChecker') });

  const isMaker = approval.submittedBy === person.id;
  const blocked = isMaker ? t('approval.blocked.maker') : !held.has(PERM_APPROVE_ROLES) ? t('approval.blocked.permission') : null;
  const waiting = approval.status === ApprovalStatus.Waiting;
  const maker = sel.findPerson(approval.submittedBy);
  const checker = sel.findPerson(approval.decidedBy);
  const rejecting = confirm === Decision.Reject;

  const decide = (approve: boolean): void => {
    dispatch({ type: StoreAction.Decide, approvalId: approval.id, approve, actorId: person.id, at: nowIso() });
    setConfirm(null);
    cue(approve ? SoundCue.Success : SoundCue.Tick);
    notify(t(approve ? 'approval.done.approved' : 'approval.done.rejected', { id: approval.id }), approve ? UiTone.Success : UiTone.Info);
  };

  return (
    <Page
      title={local(approval.title)}
      lead={`${t(APPROVAL_KIND_LABEL[approval.kind])} · ${approval.id}`}
      source="Wireframe B-08"
      width={PageWidth.Narrow}
      actions={<UiBadge tone={APPROVAL_STATUS_TONE[approval.status]}>{t(APPROVAL_STATUS_LABEL[approval.status])}</UiBadge>}
    >
      <UiSection title={t('approval.changes')} icon={IconName.Layers} card>
        <UiRowList rows={approval.changes.map((c) => ({ id: c.en, title: local(c) }))} />
        {role && <p><UiButton to={routeTo(RoutePath.Role, { id: role.id })} variant={UiButtonVariant.Secondary}>{t('approval.openRole')}</UiButton></p>}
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

      <UiSection title={t('approval.who')} icon={IconName.Users} card>
        <UiKeyValue
          items={[
            { id: 'maker', label: t('approval.maker'), value: `${maker ? local(maker.name) : '—'} · ${formatDate(approval.submittedAt)}` },
            { id: 'risk', label: t('approval.risk'), value: <UiBadge tone={SENSITIVITY_TONE[approval.risk]}>{t(SENSITIVITY_LABEL[approval.risk])}</UiBadge> },
            { id: 'checker', label: t('approval.checker'), value: checker ? local(checker.name) : t('approval.checkerPending') },
          ]}
        />
        {waiting && (
          <>
            {blocked && <UiInlineAlert id="approval-blocked" tone={UiTone.Warning} icon={IconName.Lock}>{blocked}</UiInlineAlert>}
            <div className="u-cluster">
              <UiButton icon={IconName.Check} disabled={!!blocked} aria-describedby={blocked ? 'approval-blocked' : undefined} onClick={() => setConfirm(Decision.Approve)}>
                {t('approval.approve')}
              </UiButton>
              <UiButton icon={IconName.Close} variant={UiButtonVariant.Danger} disabled={!!blocked} aria-describedby={blocked ? 'approval-blocked' : undefined} onClick={() => setConfirm(Decision.Reject)}>
                {t('approval.reject')}
              </UiButton>
            </div>
          </>
        )}
      </UiSection>

      <UiDialog
        open={confirm !== null}
        onClose={closeConfirm}
        placement={UiDialogPlacement.Center}
        title={t(rejecting ? 'approval.confirmReject' : 'approval.confirmApprove')}
        subtitle={local(approval.title)}
        footer={
          <>
            <UiButton variant={UiButtonVariant.Ghost} onClick={closeConfirm}>{t('common.cancel')}</UiButton>
            <UiButton variant={rejecting ? UiButtonVariant.Danger : UiButtonVariant.Primary} onClick={() => decide(!rejecting)}>
              {t(rejecting ? 'approval.reject' : 'approval.approve')}
            </UiButton>
          </>
        }
      >
        <p>{t(rejecting ? 'approval.confirmReject.text' : 'approval.confirmApprove.text')}</p>
      </UiDialog>
    </Page>
  );
}
