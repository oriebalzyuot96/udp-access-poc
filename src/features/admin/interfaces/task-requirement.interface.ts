import type { Domain } from '../../../core/data/enums/domain.enum';
import type { TaskShareStatus } from '../enums/task-share-status.enum';

/** One permission a task needs, with its owning domain and share status, as the detail page lists it. */
export interface TaskRequirement {
  permission: string;
  required: boolean;
  domain: Domain;
  share: TaskShareStatus;
}
