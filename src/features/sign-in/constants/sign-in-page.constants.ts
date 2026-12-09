import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { IconName } from '../../../shared/ui';
import { UserKind } from '../enums/user-kind.enum';
import type { PersonaGroup } from '../interfaces/persona-group.interface';

export const PROVIDER_LABEL: Record<IdentityProvider, TranslationKey> = {
  [IdentityProvider.DgeEntraId]: 'signIn.provider.dge',
  [IdentityProvider.UaePass]: 'signIn.provider.uaePass',
  [IdentityProvider.LocalAccount]: 'signIn.provider.local',
};

export const PERSONA_GROUPS: PersonaGroup[] = [
  { provider: IdentityProvider.DgeEntraId, icon: IconName.Building, title: 'signIn.staff', lead: 'signIn.staff.lead' },
  { provider: IdentityProvider.UaePass, icon: IconName.Fingerprint, title: 'signIn.customers', lead: 'signIn.customers.lead' },
  { provider: IdentityProvider.LocalAccount, icon: IconName.Key, title: 'signIn.legacy', lead: 'signIn.legacy.lead' },
];

/** Which persona groups each kind of user sees. */
export const KIND_PROVIDERS: Record<UserKind, IdentityProvider[]> = {
  [UserKind.Internal]: [IdentityProvider.DgeEntraId],
  [UserKind.External]: [IdentityProvider.UaePass, IdentityProvider.LocalAccount],
};
