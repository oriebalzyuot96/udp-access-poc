import { lazy, type ComponentType } from 'react';
import { IconName } from '../../../shared/ui';
import type { AppSettings } from '../../data/interfaces/app-settings.interface';
import { RoutePath } from '../enums/route-path.enum';
import { RouteArea } from '../enums/route-area.enum';
import { NavBadge } from '../enums/nav-badge.enum';
import type { AppRoute } from '../interfaces/app-route.interface';

/** Pages load on first visit; the loader's skeleton shows meanwhile. */
const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  lazy(async () => ({ default: (await load())[name] }));

export const ROUTES: AppRoute[] = [
  { path: RoutePath.SignIn, area: RouteArea.Public, page: page(() => import('../../../features/sign-in/components/SignInPage'), 'SignInPage') },
  { path: RoutePath.CustomerSignIn, area: RouteArea.Public, bare: true, page: page(() => import('../../../features/sign-in/components/CustomerSignInPage'), 'CustomerSignInPage') },
  { path: RoutePath.UaePass, area: RouteArea.Public, bare: true, page: page(() => import('../../../features/sign-in/components/UaePassPage'), 'UaePassPage') },
  { path: RoutePath.ForgotPassword, area: RouteArea.Public, bare: true, page: page(() => import('../../../features/sign-in/components/ForgotPasswordPage'), 'ForgotPasswordPage') },
  { path: RoutePath.FromTamm, area: RouteArea.Public, bare: true, page: page(() => import('../../../features/sign-in/components/TammHandoverPage'), 'TammHandoverPage') },
  { path: RoutePath.LinkUaePass, area: RouteArea.Public, bare: true, page: page(() => import('../../../features/sign-in/components/LinkUaePassPage'), 'LinkUaePassPage') },
  { path: RoutePath.DgeSignIn, area: RouteArea.Public, bare: true, page: page(() => import('../../../features/sign-in/components/DgeSignInPage'), 'DgeSignInPage') },
  { path: RoutePath.LocalAccount, area: RouteArea.Public, bare: true, page: page(() => import('../../../features/sign-in/components/LocalAccountPage'), 'LocalAccountPage') },
  {
    path: RoutePath.AdminHome,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/HomePage'), 'HomePage'),
    nav: { label: 'nav.home', icon: IconName.Home, end: true },
  },
  {
    path: RoutePath.People,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/PeoplePage'), 'PeoplePage'),
    nav: { label: 'nav.people', icon: IconName.Users },
  },
  { path: RoutePath.Interim, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/InterimAssignmentPage'), 'InterimAssignmentPage') },
  { path: RoutePath.Person, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/PeoplePage'), 'PersonPage') },
  {
    path: RoutePath.Approvals,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/ApprovalsPage'), 'ApprovalsPage'),
    nav: { label: 'nav.approvals', icon: IconName.Inbox, badge: NavBadge.WaitingApprovals },
  },
  { path: RoutePath.Approval, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/ApprovalDetailPage'), 'ApprovalDetailPage') },
  {
    path: RoutePath.Services,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/ServicesPage'), 'ServicesPage'),
    nav: { label: 'nav.services', icon: IconName.Grid },
  },
  { path: RoutePath.Resource, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/ResourcePage'), 'ResourcePage') },
  {
    path: RoutePath.Tasks,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/TasksPage'), 'TasksPage'),
    nav: { label: 'nav.tasks', icon: IconName.Clipboard },
  },
  { path: RoutePath.Task, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/TasksPage'), 'TaskPage') },
  {
    path: RoutePath.Roles,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/RolesPage'), 'RolesPage'),
    nav: { label: 'nav.roles', icon: IconName.Layers },
  },
  {
    path: RoutePath.Policies,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/PoliciesPage'), 'PoliciesPage'),
    nav: { label: 'nav.policies', icon: IconName.Sliders },
  },
  { path: RoutePath.PolicyNew, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/PolicyEditorPage'), 'PolicyEditorPage') },
  { path: RoutePath.Policy, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/PolicyEditorPage'), 'PolicyEditorPage') },
  {
    path: RoutePath.Birthright,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/BirthrightPage'), 'BirthrightPage'),
    nav: { label: 'nav.birthright', icon: IconName.UserPlus },
  },
  {
    path: RoutePath.PortalGroups,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/PortalGroupsPage'), 'PortalGroupsPage'),
    nav: { label: 'nav.portalGroups', icon: IconName.Shield },
  },
  { path: RoutePath.RoleNew, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/RoleBuilderPage'), 'RoleBuilderPage') },
  { path: RoutePath.Role, area: RouteArea.Admin, page: page(() => import('../../../features/admin/components/RoleBuilderPage'), 'RoleBuilderPage') },
  {
    path: RoutePath.Simulator,
    area: RouteArea.Admin,
    feature: 'simulator',
    page: page(() => import('../../../features/admin/components/SimulatorPage'), 'SimulatorPage'),
    nav: { label: 'nav.simulator', icon: IconName.Flask },
  },
  {
    path: RoutePath.Delegations,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/DelegationsPage'), 'DelegationsPage'),
    nav: { label: 'nav.delegations', icon: IconName.Link },
  },
  {
    path: RoutePath.Reports,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/ReportsPage'), 'ReportsPage'),
    nav: { label: 'nav.reports', icon: IconName.Chart },
  },
  {
    path: RoutePath.Saviynt,
    area: RouteArea.Admin,
    page: page(() => import('../../../features/admin/components/SaviyntPage'), 'SaviyntPage'),
    nav: { label: 'nav.saviynt', icon: IconName.Rotate },
  },
  {
    path: RoutePath.Audit,
    area: RouteArea.Admin,
    feature: 'audit',
    page: page(() => import('../../../features/admin/components/AuditPage'), 'AuditPage'),
    nav: { label: 'nav.audit', icon: IconName.List },
  },
  {
    path: RoutePath.Portal,
    area: RouteArea.Portal,
    feature: 'customerPortal',
    page: page(() => import('../../../features/portal/components/PortalPage'), 'PortalPage'),
    nav: { label: 'nav.portal', icon: IconName.Building, end: true },
  },
  { path: RoutePath.ChooseEstablishment, area: RouteArea.Portal, page: page(() => import('../../../features/portal/components/ChooseEstablishmentPage'), 'ChooseEstablishmentPage') },
  {
    path: RoutePath.Scenarios,
    area: RouteArea.Shared,
    feature: 'scenarios',
    page: page(() => import('../../../features/scenarios/components/ScenariosPage'), 'ScenariosPage'),
    nav: { label: 'nav.scenarios', icon: IconName.Play, end: true },
  },
  {
    path: RoutePath.Scenario,
    area: RouteArea.Shared,
    feature: 'scenarios',
    page: page(() => import('../../../features/scenarios/components/ScenarioPage'), 'ScenarioPage'),
  },
  {
    path: RoutePath.ApiConsole,
    area: RouteArea.Shared,
    feature: 'apiConsole',
    page: page(() => import('../../../features/api-console/components/ApiConsolePage'), 'ApiConsolePage'),
    nav: { label: 'nav.api', icon: IconName.Terminal },
  },
];

/** The routes switched on in the settings file. */
export const enabledRoutes = (features: AppSettings['features']): AppRoute[] =>
  ROUTES.filter((r) => !r.feature || features[r.feature]);

/** Fills a path's :params, e.g. routeTo(RoutePath.Person, { id: 'p-omar' }) → /admin/people/p-omar. */
export function routeTo(path: RoutePath, params: Record<string, string> = {}): string {
  return path.replace(/:(\w+)/g, (_, key: string) => encodeURIComponent(params[key] ?? ''));
}

/** Where each area starts after sign-in. */
export const AREA_HOME: Record<RouteArea, RoutePath> = {
  [RouteArea.Public]: RoutePath.SignIn,
  [RouteArea.Admin]: RoutePath.AdminHome,
  [RouteArea.Portal]: RoutePath.Portal,
  [RouteArea.Shared]: RoutePath.Scenarios,
};
