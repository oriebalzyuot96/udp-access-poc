import type { Portal } from '../../../core/data/enums/portal.enum';

/** What task mode was asked, frozen when Run is pressed (B-16). */
export interface SimulatorTaskRequest {
  personId: string;
  taskId: string;
  portal: Portal;
  actingFor: string | null;
}
