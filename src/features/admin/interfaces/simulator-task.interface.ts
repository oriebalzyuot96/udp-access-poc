import type { BusinessTask } from '../../../core/data/interfaces/business-task.interface';

/** A business task as task mode reads it: tasks.json may also list optional permissions (B-16). */
export interface SimulatorTask extends BusinessTask {
  optional?: string[];
}
