/** One key per admin page, as the permission list names it (like Digital Contracts' PageKeys). */
export enum PageKey {
  AdminHome = 'AdminHome',
  AdminPeople = 'AdminPeople',
  AdminApprovals = 'AdminApprovals',
  AdminServices = 'AdminServices',
  AdminTasks = 'AdminTasks',
  AdminRoles = 'AdminRoles',
  AdminPolicies = 'AdminPolicies',
  AdminPortalGroups = 'AdminPortalGroups',
  AdminBirthright = 'AdminBirthright',
  AdminSimulator = 'AdminSimulator',
  AdminDelegations = 'AdminDelegations',
  /** Service-centre staff serving a walk-in customer (SRS-SS-IAMAUTH 5.13, FR-AST-01/02). */
  AdminAssisted = 'AdminAssisted',
  /** Foreign trade partners and supplier engineers (FRS UC-04, UC-08; IAM UT-09). */
  AdminExternal = 'AdminExternal',
  AdminUdpAccess = 'AdminUdpAccess',
  AdminReports = 'AdminReports',
}
