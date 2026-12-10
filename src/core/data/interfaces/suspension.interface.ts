/**
 * The status of a user’s access to the UDP when it is not active (FRS-UDP-UM V1.0 10.1, UM-FR-038, UM-FR-069). Kept apart
 * from the identity account and from each role assignment: suspending it leaves every assignment with its own status.
 */
export interface Suspension {
  personId: string;
  actorId: string;
  at: string;
  reason: string;
  /** True once the access is ended: it is not restored here, reactivation follows a separate authorised process. */
  ended: boolean;
}
