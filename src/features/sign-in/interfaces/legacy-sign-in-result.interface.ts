/** The answer of POST /api/legacy/sign-in and /api/legacy/reset. */
export interface LegacySignInResult {
  migrated: boolean;
  first_time: boolean;
  person_id: string;
  app?: string;
  udp_cid: string;
  note: string;
}
