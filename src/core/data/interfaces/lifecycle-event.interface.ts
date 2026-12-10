import type { Domain } from '../enums/domain.enum';
import type { LifecycleKind } from '../enums/lifecycle-kind.enum';
import type { Region } from '../enums/region.enum';

/** One played identity or assignment event, kept for the session (see LifecycleKind). */
export interface LifecycleEvent {
  id: string;
  kind: LifecycleKind;
  /** The person; empty for a cut-over, which applies to a whole domain. */
  personId: string;
  actorId: string;
  at: string;
  /** Mover: the region before and the new region. */
  fromRegion?: Region;
  toRegion?: Region;
  /** Leaver: cut off at once instead of at the end of the last working day. */
  urgent?: boolean;
  /** Saviynt removed: the assignment. */
  assignmentId?: string;
  /** Saviynt granted or joiner: the role, its region and who approved it in Saviynt. */
  roleId?: string;
  region?: Region;
  approvedBy?: string;
  /** Cut-over: the domain, and the interim assignments Saviynt holds under the same id. */
  domain?: Domain;
  matched?: string[];
}
