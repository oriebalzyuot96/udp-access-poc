export enum StoreAction {
  Load = 'load',
  /** Saves a role as Draft (new or existing draft). */
  SaveRoleDraft = 'save-role-draft',
  /** Saves the role as In approval and adds its approval item. */
  SubmitRole = 'submit-role',
  /** Any other item kind (policy, birthright rule, interim assignment, portal group, share, registration...). */
  SubmitApproval = 'submit-approval',
  /** Approve the current step; the last step publishes. */
  Approve = 'approve',
  RequestChanges = 'request-changes',
  Reject = 'reject',
  Withdraw = 'withdraw',
  /** A draft copy of a published role; the published one keeps serving until the copy is approved. */
  NewRoleVersion = 'new-role-version',
  /** Sends the retirement of a role with no holders for approval. */
  RetireRole = 'retire-role',
  Audit = 'audit',
  /** An authorised administrator suspends a person’s access, or restores it (UM-FR-011). */
  SuspendPerson = 'suspend-person',
  RestorePerson = 'restore-person',
  EndAccess = 'end-access',
  /** Plays an identity or assignment event from DGE or Saviynt (see LifecycleKind). */
  Lifecycle = 'lifecycle',
}
