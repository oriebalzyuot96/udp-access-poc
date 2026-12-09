import { Exposure } from '../../../core/data/enums/exposure.enum';
import type { Permission } from '../../../core/data/interfaces/permission.interface';
import { PortalGroupCellState } from '../enums/portal-group-cell-state.enum';
import type { PortalGroupEntry } from '../interfaces/portal-group-entry.interface';
import type { PortalGroupPortal } from '../interfaces/portal-group-portal.interface';

/** A portal reaches an action only when the action's declared exposure includes the portal's kind (AS-CHN-01). */
export function portalGroupCellState(portal: PortalGroupPortal, permission: Permission, entries: PortalGroupEntry[]): PortalGroupCellState {
  if (!permission.exposure.includes(portal.external ? Exposure.External : Exposure.Internal)) return PortalGroupCellState.NotAllowed;
  const entry = entries.find((e) => e.portal === portal.id && e.permission === permission.key);
  if (!entry) return PortalGroupCellState.NotInGroup;
  return entry.pending ? PortalGroupCellState.Pending : PortalGroupCellState.InGroup;
}
