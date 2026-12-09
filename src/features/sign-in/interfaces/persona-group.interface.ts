import type { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import type { IconName } from '../../../shared/ui';

/** A block of test personas on the sign-in page: everyone who signs in through one provider. */
export interface PersonaGroup {
  provider: IdentityProvider;
  icon: IconName;
  title: TranslationKey;
  lead: TranslationKey;
}
