import type { SignInChannel } from '../enums/sign-in-channel.enum';
import type { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';

export interface CompleteSignInOptions {
  /** Where to go instead of the person's home. */
  to?: string;
  /** The method used this time (default: the person's own provider). */
  via?: IdentityProvider;
  /** The level of that method (default: the person's own assurance). */
  loa?: string;
  /** Where the person came from (default: straight to UDP). */
  channel?: SignInChannel;
}
