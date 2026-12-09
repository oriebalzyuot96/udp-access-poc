/**
 * How an External user signs in, by id. Under UserTypeEnum.External there are two kinds of account:
 * UAE PASS (SRS-SS-IAMAUTH FR-CU-01) and the old local account of a legacy ADAFSA application (5.14, FR-LOC-01).
 */
export enum ExternalAccountType {
  /** UAE PASS through External ID: citizen, resident, visitor or basic (PublicUserType '1' to '4'). */
  UaePass = '1',
  /** Existing user of the Training, Supplier dashboard, Self-inspector or SCIME application: local account, loa = LOCAL (PublicUserType.AppUser '6'). */
  OldAccount = '2',
}
