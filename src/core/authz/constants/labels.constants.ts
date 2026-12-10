import { ApprovalKind } from '../../data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../data/enums/approval-status.enum';
import { AssignmentSource } from '../../data/enums/assignment-source.enum';
import { DecisionStep } from '../../data/enums/decision-step.enum';
import { DelegationStatus } from '../../data/enums/delegation-status.enum';
import { Domain } from '../../data/enums/domain.enum';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import { Region } from '../../data/enums/region.enum';
import { RoleStatus } from '../../data/enums/role-status.enum';
import { Sensitivity } from '../../data/enums/sensitivity.enum';
import { StepResult } from '../../data/enums/step-result.enum';
import type { TranslationKey } from '../../i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';

export const STEP_LABEL: Record<DecisionStep, TranslationKey> = {
  [DecisionStep.CallerAndToken]: 'step.0',
  [DecisionStep.CurrentInputs]: 'step.1',
  [DecisionStep.Portal]: 'step.2',
  [DecisionStep.ActingFor]: 'step.3',
  [DecisionStep.Grant]: 'step.4',
  [DecisionStep.Scope]: 'step.5',
  [DecisionStep.Ownership]: 'step.6',
  [DecisionStep.Policies]: 'step.7',
  [DecisionStep.Conflicts]: 'step.8',
  [DecisionStep.ProtectedFields]: 'step.9',
  [DecisionStep.TraceAndAudit]: 'step.10',
};

/** What a person is told. Never a permission key, rule ID, reason code or trace (AS-DEC rules). */
export const REASON_MESSAGE: Record<ReasonCode, TranslationKey> = {
  [ReasonCode.TokenInvalid]: 'reason.token_invalid',
  [ReasonCode.StepUpRequired]: 'reason.step_up_required',
  [ReasonCode.UpgradeRequired]: 'reason.upgrade_required',
  [ReasonCode.PolicyUnavailable]: 'reason.policy_unavailable',
  [ReasonCode.ChannelNotAllowed]: 'reason.channel_not_allowed',
  [ReasonCode.EstablishmentNotDelegated]: 'reason.establishment_not_delegated',
  [ReasonCode.LicenceInvalid]: 'reason.licence_invalid',
  [ReasonCode.AccessSuspended]: 'reason.access_suspended',
  [ReasonCode.AccessEnded]: 'reason.access_ended',
  [ReasonCode.MissingPermission]: 'reason.missing_permission',
  [ReasonCode.OutOfScope]: 'reason.out_of_scope',
  [ReasonCode.NotOwner]: 'reason.not_owner',
  [ReasonCode.PolicyFailed]: 'reason.policy_failed',
  [ReasonCode.SodViolation]: 'reason.sod_violation',
  [ReasonCode.FieldMasked]: 'reason.field_masked',
};

export const RESULT_LABEL: Record<StepResult, TranslationKey> = {
  [StepResult.Pass]: 'result.pass',
  [StepResult.Fail]: 'result.fail',
  [StepResult.Refuse]: 'result.refuse',
  [StepResult.Mask]: 'result.mask',
  [StepResult.Skipped]: 'result.skipped',
  [StepResult.Record]: 'result.record',
};

export const RESULT_TONE: Record<StepResult, UiTone> = {
  [StepResult.Pass]: UiTone.Success,
  [StepResult.Fail]: UiTone.Danger,
  [StepResult.Refuse]: UiTone.Warning,
  [StepResult.Mask]: UiTone.Warning,
  [StepResult.Skipped]: UiTone.Neutral,
  [StepResult.Record]: UiTone.Info,
};

export const DOMAIN_LABEL: Record<Domain, TranslationKey> = {
  [Domain.AnimalHealth]: 'domain.ah',
  [Domain.Licensing]: 'domain.lic',
  [Domain.Inspection]: 'domain.ins',
  [Domain.FoodSafety]: 'domain.fs',
  [Domain.Platform]: 'domain.platform',
};

export const REGION_LABEL: Record<Region, TranslationKey> = {
  [Region.AbuDhabi]: 'region.abu-dhabi',
  [Region.AlAin]: 'region.al-ain',
  [Region.AlDhafra]: 'region.al-dhafra',
};

export const SENSITIVITY_LABEL: Record<Sensitivity, TranslationKey> = {
  [Sensitivity.Low]: 'sensitivity.low',
  [Sensitivity.Medium]: 'sensitivity.medium',
  [Sensitivity.High]: 'sensitivity.high',
};

export const SENSITIVITY_TONE: Record<Sensitivity, UiTone> = {
  [Sensitivity.Low]: UiTone.Neutral,
  [Sensitivity.Medium]: UiTone.Info,
  [Sensitivity.High]: UiTone.Warning,
};

export const SOURCE_LABEL: Record<AssignmentSource, TranslationKey> = {
  [AssignmentSource.Saviynt]: 'source.saviynt',
  [AssignmentSource.Birthright]: 'source.birthright',
  [AssignmentSource.Interim]: 'source.interim',
  [AssignmentSource.Emergency]: 'source.emergency',
};

export const ROLE_STATUS_LABEL: Record<RoleStatus, TranslationKey> = {
  [RoleStatus.Draft]: 'roleStatus.draft',
  [RoleStatus.Submitted]: 'roleStatus.submitted',
  [RoleStatus.Published]: 'roleStatus.published',
  [RoleStatus.Retired]: 'roleStatus.retired',
};

export const ROLE_STATUS_TONE: Record<RoleStatus, UiTone> = {
  [RoleStatus.Draft]: UiTone.Neutral,
  [RoleStatus.Submitted]: UiTone.Warning,
  [RoleStatus.Published]: UiTone.Success,
  [RoleStatus.Retired]: UiTone.Neutral,
};

export const APPROVAL_KIND_LABEL: Record<ApprovalKind, TranslationKey> = {
  [ApprovalKind.RoleChange]: 'approvalKind.role-change',
  [ApprovalKind.InterimAssignment]: 'approvalKind.interim-assignment',
  [ApprovalKind.Policy]: 'approvalKind.policy',
  [ApprovalKind.BirthrightRule]: 'approval.kind.birthright-rule',
  [ApprovalKind.Registration]: 'approval.kind.registration',
  [ApprovalKind.AggregatedOperation]: 'approval.kind.aggregated-operation',
  [ApprovalKind.PortalGroup]: 'approval.kind.portal-group',
  [ApprovalKind.ShareRequest]: 'approval.kind.share-request',
  [ApprovalKind.TaskChange]: 'approval.kind.task-change',
  [ApprovalKind.AppMapping]: 'approval.kind.app-mapping',
  [ApprovalKind.PrivilegedActivation]: 'approval.kind.privileged-activation',
  [ApprovalKind.CapacityMapping]: 'approval.kind.capacityMapping',
};

export const APPROVAL_STATUS_LABEL: Record<ApprovalStatus, TranslationKey> = {
  [ApprovalStatus.Waiting]: 'approvalStatus.waiting',
  [ApprovalStatus.Approved]: 'approvalStatus.approved',
  [ApprovalStatus.Rejected]: 'approvalStatus.rejected',
  [ApprovalStatus.ChangesRequested]: 'approval.status.changes-requested',
  [ApprovalStatus.Withdrawn]: 'approval.status.withdrawn',
};

export const APPROVAL_STATUS_TONE: Record<ApprovalStatus, UiTone> = {
  [ApprovalStatus.Waiting]: UiTone.Warning,
  [ApprovalStatus.Approved]: UiTone.Success,
  [ApprovalStatus.Rejected]: UiTone.Danger,
  [ApprovalStatus.ChangesRequested]: UiTone.Info,
  [ApprovalStatus.Withdrawn]: UiTone.Neutral,
};

export const DELEGATION_STATUS_LABEL: Record<DelegationStatus, TranslationKey> = {
  [DelegationStatus.Active]: 'delegationStatus.active',
  [DelegationStatus.Ended]: 'delegationStatus.ended',
};
