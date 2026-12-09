import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** A test UAE PASS account (public/data/{en,ar}/uae-pass-accounts.json). Its attributes feed the classification. */
export interface UaePassAccount {
  id: string;
  personId: string;
  emiratesId: string | null;
  /** Visitors have a unified number instead of an Emirates ID. */
  unifiedNumber: string | null;
  email: string;
  mobile: string;
  /** ISO 3166 alpha-3, as ICP returns it. */
  nationality: string;
  /** SOP1, SOP2 or SOP3. */
  userType: string;
  label: LocalText;
  /** True when UDP has no customer record yet: the first sign-in creates it. */
  firstSignIn: boolean;
}
