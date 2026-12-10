import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import type { SaviyntSimMode } from '../enums/saviynt-sim-mode.enum';

/**
 * SRS-SS-AUTHZ B-01 and B-04: "opens Saviynt with UDP preselected". Saviynt is not part of this POC, so a simulated
 * Saviynt page opens in a new tab instead.
 */
export function openSaviynt(mode: SaviyntSimMode, personId: string | undefined, roleId?: string): void {
  const query = new URLSearchParams({ mode, app: 'UDP', ...(personId ? { person: personId } : {}), ...(roleId ? { role: roleId } : {}) });
  window.open(`${window.location.pathname}#${RoutePath.SaviyntSim}?${query.toString()}`, '_blank', 'noopener');
}
