import type { PortalGroupEntry } from './portal-group-entry.interface';
import type { PortalGroupPortal } from './portal-group-portal.interface';

/** public/data/{en,ar}/portal-groups.json */
export interface PortalGroupData {
  portals: PortalGroupPortal[];
  entries: PortalGroupEntry[];
}
