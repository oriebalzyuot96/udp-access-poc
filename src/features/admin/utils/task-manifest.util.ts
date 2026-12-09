import { TaskSourceKind } from '../enums/task-source-kind.enum';
import type { TaskDetail } from '../interfaces/task-detail.interface';

/** The task manifest a BFF (or a service, for a composite operation) registered, in the shape of SRS-SS-AUTHZ B.3. */
export function buildTaskManifest(task: TaskDetail): Record<string, unknown> {
  return {
    [task.sourceKind === TaskSourceKind.Bff ? 'bff' : 'service']: task.registeredBy,
    version: task.version,
    tasks: [
      {
        id: task.id,
        name: task.name,
        screens: task.screens,
        requires: task.requires,
        ...(task.optional.length > 0 ? { optional: task.optional } : {}),
        audiences: task.audiences,
      },
    ],
  };
}
