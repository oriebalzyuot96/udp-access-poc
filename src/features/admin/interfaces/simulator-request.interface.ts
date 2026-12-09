import type { Portal } from '../../../core/data/enums/portal.enum';

/** What the simulator was asked, frozen when Run is pressed (B-15). */
export interface SimulatorRequest {
  personId: string;
  permissionKey: string;
  recordId: string;
  portal: Portal;
  actingFor: string | null;
  stale: boolean;
  /** What-if: a draft or in-approval role, as if published and held. */
  draftRoleId: string | null;
  /** What-if: a draft or in-approval policy version, as `id@version`, as if published. */
  draftPolicyRef: string | null;
}
