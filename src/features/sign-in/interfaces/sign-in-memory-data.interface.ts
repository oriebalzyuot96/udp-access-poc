import type { RememberedSignIn } from './remembered-sign-in.interface';

/** What the browser keeps for the simulation: UAE PASS links made, and how each person last signed in. */
export interface SignInMemoryData {
  /** Person → the UAE PASS level of the linked account. */
  links: Record<string, string>;
  sessions: Record<string, RememberedSignIn>;
}
