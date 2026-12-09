import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { TaskShareStatus } from '../enums/task-share-status.enum';

export const TASK_SHARE_STATUS: Record<TaskShareStatus, { label: TranslationKey; tone: UiTone }> = {
  [TaskShareStatus.OwnDomain]: { label: 'task.share.own', tone: UiTone.Neutral },
  [TaskShareStatus.Shareable]: { label: 'task.share.shareable', tone: UiTone.Info },
  [TaskShareStatus.Requested]: { label: 'task.share.requested', tone: UiTone.Warning },
  [TaskShareStatus.Approved]: { label: 'task.share.approved', tone: UiTone.Success },
  [TaskShareStatus.Refused]: { label: 'task.share.refused', tone: UiTone.Danger },
};
