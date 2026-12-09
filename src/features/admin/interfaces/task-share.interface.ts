import type { TaskShareStatus } from '../enums/task-share-status.enum';

/** A task's use of another domain's permission. */
export interface TaskShare {
  permission: string;
  status: TaskShareStatus;
  requestedAt: string | null;
}
