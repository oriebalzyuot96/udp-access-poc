import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';

/** FRS-UDP-UM 10.1, role assignment level. */
export const PERSON_ASSIGNMENT_STATUS: Record<AssignmentStatus, { label: TranslationKey; tone: UiTone }> = {
  [AssignmentStatus.PendingExecution]: { label: 'person.assignmentStatus.pending', tone: UiTone.Info },
  [AssignmentStatus.Active]: { label: 'person.assignmentStatus.active', tone: UiTone.Success },
  [AssignmentStatus.Suspended]: { label: 'person.assignmentStatus.suspended', tone: UiTone.Danger },
  [AssignmentStatus.Ended]: { label: 'person.assignmentStatus.ended', tone: UiTone.Neutral },
};
