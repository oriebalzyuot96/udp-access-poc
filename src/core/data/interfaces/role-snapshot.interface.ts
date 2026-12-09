import type { Role } from './role.interface';

/** The role as submitted and the published version it replaces, so the difference stays after publishing. */
export interface RoleSnapshot {
  before: Role | null;
  after: Role;
  /** True when the item retires the role rather than changing it. */
  retire: boolean;
}
