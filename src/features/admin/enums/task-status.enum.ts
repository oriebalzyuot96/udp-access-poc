/** Business task status (wireframe B-11). */
export enum TaskStatus {
  Active = 'active',
  /** Needs another domain's read that is not shared yet (AS-TSK-04). */
  WaitingShare = 'waiting-share',
  /** A new version adds a permission to published roles; their owners approve first (AS-TSK-05). */
  WaitingOwners = 'waiting-owners',
}
