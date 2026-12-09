/** Who the signed-in user is, by id (like Digital Contracts' UserTypeEnum). */
export enum UserTypeEnum {
  /** ADAFSA staff, signed in through DGE Entra ID. */
  Internal = '1',
  /** Customers and partners, signed in through UAE PASS. */
  External = '2',
  /** Users of the old public apps, on a local account until they move to UAE PASS. */
  LegacyAccount = '3',
}
