import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** What happens when the last approver approves (B.5 "Takes effect"). */
export const APPROVAL_EFFECT: Record<ApprovalKind, TranslationKey> = {
  [ApprovalKind.RoleChange]: 'approval.effect.role-change',
  [ApprovalKind.InterimAssignment]: 'approval.effect.interim-assignment',
  [ApprovalKind.Policy]: 'approval.effect.policy',
  [ApprovalKind.BirthrightRule]: 'approval.effect.birthright-rule',
  [ApprovalKind.Registration]: 'approval.effect.registration',
  [ApprovalKind.AggregatedOperation]: 'approval.effect.aggregated-operation',
  [ApprovalKind.PortalGroup]: 'approval.effect.portal-group',
  [ApprovalKind.ShareRequest]: 'approval.effect.share-request',
  [ApprovalKind.TaskChange]: 'approval.effect.task-change',
  [ApprovalKind.AppMapping]: 'approval.effect.app-mapping',
  [ApprovalKind.PrivilegedActivation]: 'approval.effect.privileged-activation',
  [ApprovalKind.CapacityMapping]: 'approval.effect.capacityMapping',
};
