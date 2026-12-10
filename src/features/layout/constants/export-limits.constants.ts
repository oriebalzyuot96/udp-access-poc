import { AdminRole } from '../../../core/authz/enums/admin-role.enum';

/** FR-DP-07: the most rows each role may export at once; a larger extract needs approval. Sample values: the documents set no numbers. */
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

/** Without an admin role (portal users): their own records only. Sample value. */
export const EXPORT_ROW_LIMIT_DEFAULT = 100;

/** FR-DP-07: unusual download volume raises an alert. Sample values: the documents set no count or window. */
export const EXPORT_ALERT_COUNT = 5;
export const EXPORT_ALERT_WINDOW_MS = 10 * 60 * 1000;
