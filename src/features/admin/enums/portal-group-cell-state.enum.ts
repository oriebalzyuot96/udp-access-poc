/** One cell of the portal resource groups grid (B.6.17). */
export enum PortalGroupCellState {
  InGroup = 'in-group',
  NotInGroup = 'not-in-group',
  /** Added to an external portal, waiting for InfoSec. */
  Pending = 'pending',
  /** The action's declared exposure does not include this portal (AS-CHN-01). */
  NotAllowed = 'not-allowed',
}
