/** Every item type that goes through the approval path (SRS-SS-AUTHZ B.5, B.6.7). */
export enum ApprovalKind {
  RoleChange = 'role-change',
  InterimAssignment = 'interim-assignment',
  Policy = 'policy',
  BirthrightRule = 'birthright-rule',
  Registration = 'registration',
  AggregatedOperation = 'aggregated-operation',
  PortalGroup = 'portal-group',
  ShareRequest = 'share-request',
  /** A task version that adds a permission to published roles (AS-TSK-05). */
  TaskChange = 'task-change',
  /** A change to the udp_apps → platform role mapping (AS-APP-02). */
  AppMapping = 'app-mapping',
}
