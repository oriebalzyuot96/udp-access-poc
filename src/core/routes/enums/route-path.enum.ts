/**
 * Every route lives here, once. App.tsx builds the router from this list, the shell builds its
 * navigation from it, and pages link with routeTo() instead of typing paths.
 */
export enum RoutePath {
  SignIn = '/',
  CustomerSignIn = '/sign-in/customer',
  UaePass = '/sign-in/uae-pass',
  LocalAccount = '/sign-in/account',
  AdminHome = '/admin',
  People = '/admin/people',
  Person = '/admin/people/:id',
  Approvals = '/admin/approvals',
  Approval = '/admin/approvals/:id',
  Services = '/admin/services',
  Roles = '/admin/roles',
  RoleNew = '/admin/roles/new',
  Role = '/admin/roles/:id',
  Simulator = '/admin/simulator',
  Delegations = '/admin/delegations',
  Saviynt = '/admin/saviynt',
  Audit = '/admin/audit',
  Portal = '/portal',
  Scenarios = '/scenarios',
  Scenario = '/scenarios/:id',
  ApiConsole = '/api-console',
}
