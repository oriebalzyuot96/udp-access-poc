import type { BusinessTask } from '../../../core/data/interfaces/business-task.interface';
import type { TaskSourceKind } from '../enums/task-source-kind.enum';
import type { TaskStatus } from '../enums/task-status.enum';
import type { TaskPendingVersion } from './task-pending-version.interface';
import type { TaskShare } from './task-share.interface';

/** A business task as registered (AS-TSK-01). Extra fields of tasks.json. */
export interface TaskDetail extends BusinessTask {
  optional: string[];
  registeredBy: string;
  sourceKind: TaskSourceKind;
  version: string;
  screens: string[];
  audiences: string[];
  status: TaskStatus;
  shares: TaskShare[];
  pending: TaskPendingVersion | null;
  registeredAt: string;
}
