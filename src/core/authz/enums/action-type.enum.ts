/** The actions a permission may carry on a page. Numbered ids, as the API would send them. */
export enum ActionType {
  View = 1,
  Create = 2,
  Edit = 3,
  Delete = 4,
  Export = 5,
  Approve = 6,
  Reject = 7,
  Sync = 8,
  Reconcile = 9,
  InterimAssign = 10,
  Simulate = 11,
  RequestChanges = 12,
  Withdraw = 13,
  Retire = 14,
  /** A data owner approves or refuses sharing a read with another domain (B.6.11). */
  ApproveShare = 15,
  /** InfoSec approves adding an action to an external portal (B.6.17). */
  ApproveExternal = 16,
  /** Suspend a person’s access and restore it later (FRS-UDP-UM UM-FR-011). */
  Suspend = 17,
  /** End a user’s access to the UDP; reactivation follows a separate authorised process (FRS-UDP-UM V1.0 UM-FR-069, UC-17). */
  EndAccess = 18,
}
