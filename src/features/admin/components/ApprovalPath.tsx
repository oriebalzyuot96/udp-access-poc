import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { currentStep } from '../../../core/data/services/approval-rules.service';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { IconName, UiBadge, UiRowList, UiTone } from '../../../shared/ui';
import { RoleStepState } from '../enums/role-step-state.enum';
import { useApprovalText } from '../hooks/use-approval-text.hook';
import type { ApprovalPathProps } from '../interfaces/approval-path-props.interface';

const STATE: Record<RoleStepState, { tone: UiTone; label: TranslationKey; icon: IconName }> = {
  [RoleStepState.Done]: { tone: UiTone.Success, label: 'approval.path.done', icon: IconName.CheckCircle },
  [RoleStepState.Current]: { tone: UiTone.Warning, label: 'approval.path.current', icon: IconName.Clock },
  [RoleStepState.Next]: { tone: UiTone.Neutral, label: 'approval.path.next', icon: IconName.ChevronEnd },
  [RoleStepState.Stopped]: { tone: UiTone.Neutral, label: 'approval.path.stopped', icon: IconName.Minus },
};

/** B.6.8: the approval path, maker first, then each approver step as done, current or next. */
export function ApprovalPath({ approval }: ApprovalPathProps) {
  const { t, formatDateTime } = useI18n();
  const { personName, stepLabel } = useApprovalText();
  const current = currentStep(approval);
  const open = approval.status === ApprovalStatus.Waiting;

  const rows = [
    {
      id: 'maker',
      icon: IconName.User,
      title: t('approval.path.maker', { name: personName(approval.submittedBy) }),
      meta: formatDateTime(approval.submittedAt),
      end: <UiBadge tone={UiTone.Success}>{t('approval.path.done')}</UiBadge>,
    },
    ...approval.steps.map((step) => {
      const state = step.decidedBy ? RoleStepState.Done : step.id === current?.id ? RoleStepState.Current : open ? RoleStepState.Next : RoleStepState.Stopped;
      const s = STATE[state];
      return {
        id: step.id,
        icon: s.icon,
        title: stepLabel(step),
        meta: step.decidedBy ? t('approval.path.decided', { name: personName(step.decidedBy), date: step.decidedAt ? formatDateTime(step.decidedAt) : '' }) : undefined,
        end: <UiBadge tone={s.tone}>{t(s.label)}</UiBadge>,
      };
    }),
  ];
  return <UiRowList rows={rows} label={t('approval.path')} />;
}
