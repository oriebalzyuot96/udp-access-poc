/** The scope of a role granted by a birthright rule (AS-BRT-01). */
export enum BirthrightScope {
  /** The person's own organization unit; it follows them when they move. */
  OwnUnit = 'own-unit',
  /** Every region. */
  Everywhere = 'everywhere',
}
