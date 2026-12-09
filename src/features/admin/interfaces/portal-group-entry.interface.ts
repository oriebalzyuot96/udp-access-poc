/** One action in one portal's resource group. */
export interface PortalGroupEntry {
  portal: string;
  permission: string;
  /** An external entry waits for InfoSec approval before the portal can reach the action. */
  pending: boolean;
  requestedBy: string | null;
  requestedAt: string | null;
}
