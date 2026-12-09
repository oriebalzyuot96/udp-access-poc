import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { BirthrightApprover } from '../enums/birthright-approver.enum';
import { BirthrightChange } from '../enums/birthright-change.enum';
import { BirthrightScope } from '../enums/birthright-scope.enum';
import { BirthrightStatus } from '../enums/birthright-status.enum';

export const BIRTHRIGHT_STATUS_LABEL: Record<BirthrightStatus, TranslationKey> = {
  [BirthrightStatus.Draft]: 'birthright.status.draft',
  [BirthrightStatus.InApproval]: 'birthright.status.inApproval',
  [BirthrightStatus.Published]: 'birthright.status.published',
  [BirthrightStatus.Retired]: 'birthright.status.retired',
};

export const BIRTHRIGHT_STATUS_TONE: Record<BirthrightStatus, UiTone> = {
  [BirthrightStatus.Draft]: UiTone.Neutral,
  [BirthrightStatus.InApproval]: UiTone.Warning,
  [BirthrightStatus.Published]: UiTone.Success,
  [BirthrightStatus.Retired]: UiTone.Neutral,
};

export const BIRTHRIGHT_SCOPE_LABEL: Record<BirthrightScope, TranslationKey> = {
  [BirthrightScope.OwnUnit]: 'birthright.scope.ownUnit',
  [BirthrightScope.Everywhere]: 'birthright.scope.everywhere',
};

export const BIRTHRIGHT_APPROVER_LABEL: Record<BirthrightApprover, TranslationKey> = {
  [BirthrightApprover.SecondAdmin]: 'birthright.approver.secondAdmin',
  [BirthrightApprover.InfoSec]: 'birthright.approver.infosec',
};

export const BIRTHRIGHT_CHANGE_LABEL: Record<BirthrightChange, TranslationKey> = {
  [BirthrightChange.Gain]: 'birthright.gain',
  [BirthrightChange.Lose]: 'birthright.lose',
};

export const BIRTHRIGHT_CHANGE_TONE: Record<BirthrightChange, UiTone> = {
  [BirthrightChange.Gain]: UiTone.Success,
  [BirthrightChange.Lose]: UiTone.Danger,
};
