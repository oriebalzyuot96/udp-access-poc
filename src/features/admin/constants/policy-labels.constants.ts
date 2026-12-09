import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { PolicyAttributeSource } from '../enums/policy-attribute-source.enum';
import { PolicyEffect } from '../enums/policy-effect.enum';
import { PolicyOperator } from '../enums/policy-operator.enum';
import { PolicyOutcome } from '../enums/policy-outcome.enum';
import { PolicyStatus } from '../enums/policy-status.enum';

/** Text keys and tones for the policy enums, in one place for the list and the editor. */
export const POLICY_LABELS = {
  status: {
    [PolicyStatus.Draft]: 'policies.status.draft',
    [PolicyStatus.InApproval]: 'policies.status.inApproval',
    [PolicyStatus.Published]: 'policies.status.published',
    [PolicyStatus.Retired]: 'policies.status.retired',
  } satisfies Record<PolicyStatus, TranslationKey>,
  statusTone: {
    [PolicyStatus.Draft]: UiTone.Neutral,
    [PolicyStatus.InApproval]: UiTone.Info,
    [PolicyStatus.Published]: UiTone.Success,
    [PolicyStatus.Retired]: UiTone.Warning,
  } satisfies Record<PolicyStatus, UiTone>,
  effect: {
    [PolicyEffect.AllowOnlyWhen]: 'policies.effect.allowOnlyWhen',
    [PolicyEffect.DenyWhen]: 'policies.effect.denyWhen',
  } satisfies Record<PolicyEffect, TranslationKey>,
  operator: {
    [PolicyOperator.Equals]: 'policy.op.equals',
    [PolicyOperator.IsNot]: 'policy.op.isNot',
    [PolicyOperator.IsIn]: 'policy.op.isIn',
    [PolicyOperator.IsNotIn]: 'policy.op.isNotIn',
    [PolicyOperator.Before]: 'policy.op.before',
    [PolicyOperator.After]: 'policy.op.after',
    [PolicyOperator.WithinDays]: 'policy.op.withinDays',
    [PolicyOperator.Exists]: 'policy.op.exists',
  } satisfies Record<PolicyOperator, TranslationKey>,
  outcome: {
    [PolicyOutcome.Allow]: 'policy.outcome.allow',
    [PolicyOutcome.Deny]: 'policy.outcome.deny',
  } satisfies Record<PolicyOutcome, TranslationKey>,
  source: {
    [PolicyAttributeSource.Record]: 'policy.source.record',
    [PolicyAttributeSource.Subject]: 'policy.source.subject',
    [PolicyAttributeSource.Assignment]: 'policy.source.assignment',
    [PolicyAttributeSource.Context]: 'policy.source.context',
  } satisfies Record<PolicyAttributeSource, TranslationKey>,
} as const;
