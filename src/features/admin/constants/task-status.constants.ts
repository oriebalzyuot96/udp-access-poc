import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { TaskStatus } from '../enums/task-status.enum';

export const TASK_STATUS: Record<TaskStatus, { label: TranslationKey; tone: UiTone }> = {
  [TaskStatus.Active]: { label: 'tasks.status.active', tone: UiTone.Success },
  [TaskStatus.WaitingShare]: { label: 'tasks.status.waitingShare', tone: UiTone.Warning },
  [TaskStatus.WaitingOwners]: { label: 'tasks.status.waitingOwners', tone: UiTone.Warning },
};
