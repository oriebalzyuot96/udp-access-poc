import type { SignInChannel } from '../enums/sign-in-channel.enum';
import type { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';

/** How the current person signed in this time: after a link, loa follows the method used (FR-LOC-07). */
export interface RememberedSignIn {
  via: IdentityProvider;
  loa: string;
  /** Where the person came from: TAMM hands over to UAE PASS, it does not sign anyone in (DR-06). */
  channel?: SignInChannel;
}
