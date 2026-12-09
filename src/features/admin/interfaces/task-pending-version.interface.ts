/** A new task version that adds permissions to published roles and waits for their owners (AS-TSK-05). */
export interface TaskPendingVersion {
  version: string;
  adds: string[];
  roles: string[];
  since: string;
}
