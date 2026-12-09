/** An account in one of the four legacy public applications (SRS-SS-IAMAUTH 5.14). */
export interface LegacyAccount {
  email: string;
  app: string;
  /** null when the legacy store holds no usable hash: the person must reset. */
  password: string | null;
  migrated: boolean;
  udpCid: string;
  /** The person in public/data/{en,ar}/people.json who signs in with this account. */
  personId: string;
}
