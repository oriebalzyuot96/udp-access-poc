/** Who holds a role. Customer roles are held by customer type or through a delegation, not by stored assignments. */
export interface RoleHolders {
  staff: number;
  /** A customer type carries it (B.6.12 "By type"). */
  byType: boolean;
  /** People holding it through an active delegation (B.6.12 "Delegated"). */
  delegated: number;
  /** Anyone at all: a role is retired only when this is 0 (AS-ROL-07). */
  total: number;
}
