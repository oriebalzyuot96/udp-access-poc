/** Where a registered attribute comes from (B.4 "Attributes"). */
export enum PolicyAttributeSource {
  /** record.* from the resource manifest. */
  Record = 'record',
  /** subject.* from the token. */
  Subject = 'subject',
  /** assignment.scope.* from the assignment. */
  Assignment = 'assignment',
  /** context.* from the request (portal, acting-for). */
  Context = 'context',
}
