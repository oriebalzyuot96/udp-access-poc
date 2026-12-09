import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { IconName, UiTone } from '../../../shared/ui';
import { ScenarioGroup } from '../enums/scenario-group.enum';
import { StepKind } from '../enums/step-kind.enum';

/** How long each step shows when playing. Motion settings do not change it: it is reading time. */
export const STEP_INTERVAL_MS = 2600;

export const GROUP_LABEL: Record<ScenarioGroup, TranslationKey> = {
  [ScenarioGroup.SignIn]: 'scenarios.group.sign-in',
  [ScenarioGroup.Runtime]: 'scenarios.group.runtime',
  [ScenarioGroup.Lifecycle]: 'scenarios.group.lifecycle',
  [ScenarioGroup.Governance]: 'scenarios.group.governance',
  [ScenarioGroup.Operations]: 'scenarios.group.operations',
};

export const GROUP_ORDER: readonly ScenarioGroup[] = Object.values(ScenarioGroup);

export const KIND_TONE: Record<StepKind, UiTone> = {
  [StepKind.Info]: UiTone.Info,
  [StepKind.Check]: UiTone.Neutral,
  [StepKind.Wait]: UiTone.Warning,
  [StepKind.Ok]: UiTone.Success,
  [StepKind.Fail]: UiTone.Danger,
};

export const KIND_ICON: Record<StepKind, IconName> = {
  [StepKind.Info]: IconName.Info,
  [StepKind.Check]: IconName.Shield,
  [StepKind.Wait]: IconName.Pause,
  [StepKind.Ok]: IconName.CheckCircle,
  [StepKind.Fail]: IconName.XCircle,
};

export const KIND_LABEL: Record<StepKind, TranslationKey> = {
  [StepKind.Info]: 'scenarios.kind.info',
  [StepKind.Check]: 'scenarios.kind.check',
  [StepKind.Wait]: 'scenarios.kind.wait',
  [StepKind.Ok]: 'scenarios.kind.ok',
  [StepKind.Fail]: 'scenarios.kind.fail',
};
