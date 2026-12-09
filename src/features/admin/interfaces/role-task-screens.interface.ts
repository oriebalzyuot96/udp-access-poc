import type { BusinessTask } from '../../../core/data/interfaces/business-task.interface';

/** A task of the role and the screens it opens (AS-NFR-07). */
export interface RoleTaskScreens {
  task: BusinessTask;
  screens: string[];
}
