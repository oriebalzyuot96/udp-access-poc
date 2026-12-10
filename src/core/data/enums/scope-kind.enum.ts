
/** FR-AZ-03: own organization unit (the default), region, sector or all. */
export enum ScopeKind {
  /** AS-ASG-02: the person’s own unit, resolved at decision time, so it follows them when they move. */
  OrgUnit = 'org-unit',
  Region = 'region',
  /** Every region, but only records of the role’s own sector (its domain). */
  Sector = 'sector',
  Everywhere = 'everywhere',
}
