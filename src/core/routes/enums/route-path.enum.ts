/**
 * Every route lives here, once. App.tsx builds the router from this list, the shell builds its
 * navigation from it, and pages link with routeTo() instead of typing paths.
 */
export enum RoutePath {
  SignIn = '/',
  AdminHome = '/admin',
  People = '/admin/people',
  Person = '/admin/people/:id',
  Interim = '/admin/people/:id/interim',
  Approvals = '/admin/approvals',
  Approval = '/admin/approvals/:id',
  Services = '/admin/services',
  Resource = '/admin/services/resources/:key',
  Tasks = '/admin/tasks',
  Task = '/admin/tasks/:id',
  Policies = '/admin/policies',
  PolicyNew = '/admin/policies/new',
  Policy = '/admin/policies/:id',
  PortalGroups = '/admin/portal-groups',
  Reports = '/admin/reports',
  Birthright = '/admin/birthright',
  Roles = '/admin/roles',
  RoleNew = '/admin/roles/new',
  Role = '/admin/roles/:id',
  Simulator = '/admin/simulator',
  Delegations = '/admin/delegations',
  Assisted = '/admin/assisted',
  External = '/admin/external',
  UdpAccess = '/admin/udp-access',
  /** A stand-in for Saviynt, opened in a new tab (B-01, B-04). */
  SaviyntSim = '/saviynt',
  /** A stand-in for the Delegation service, opened in a new tab by “Open case” (B.6.16). */
  DelegationSim = '/delegation-service',
  Scenarios = '/scenarios',
  Scenario = '/scenarios/:id',
  ApiConsole = '/api-console',
}
