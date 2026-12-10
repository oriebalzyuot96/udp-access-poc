import { AdminRole } from '../../../core/authz/enums/admin-role.enum';

/** FR-DP-07: the most rows each role may export at once; a larger extract needs approval. */
export const EXPORT_ROW_LIMIT: Record<AdminRole, number> = {
  [AdminRole.PlatformAdmin]: 2000,
  [AdminRole.DomainAdmin]: 1000,
  [AdminRole.DomainOwner]: 1000,
  [AdminRole.InfoSec]: 5000,
  [AdminRole.Auditor]: 5000,
  [AdminRole.DelegationOfficer]: 500,
  // FRS-UDP-UM V1.0 9.5: the UDP Access Administrator does not export.
  [AdminRole.AccessAdmin]: 0,
};

/** Without an admin role (portal users): their own records only. */
export const EXPORT_ROW_LIMIT_DEFAULT = 100;

/** FR-DP-07: more exports than this within the window raises an alert to Information Security. */
export const EXPORT_ALERT_COUNT = 5;
export const EXPORT_ALERT_WINDOW_MS = 10 * 60 * 1000;
