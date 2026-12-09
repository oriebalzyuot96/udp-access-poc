import { PublicUserType } from '../../../core/authz/enums/public-user-type.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** The name of each public user type (SRS-SS-IAMAUTH 4.4, FR-CU-03 to FR-CU-06). */
export const PUBLIC_TYPE_LABEL: Record<PublicUserType, TranslationKey> = {
  [PublicUserType.Citizen]: 'publicType.citizen',
  [PublicUserType.Resident]: 'publicType.resident',
  [PublicUserType.Visitor]: 'publicType.visitor',
  [PublicUserType.Basic]: 'publicType.basic',
  [PublicUserType.TradePartner]: 'publicType.tradePartner',
  [PublicUserType.AppUser]: 'publicType.appUser',
};
