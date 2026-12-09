import type { I18nValue } from '../../i18n/interfaces/i18n-value.interface';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';

/** What the message functions read: the translator and the lookups for role names and policy messages. */
export interface UserMessageDeps {
  t: I18nValue['t'];
  local: I18nValue['local'];
  /** The display name of a role, or undefined when it is unknown. */
  roleName: (roleId: string) => LocalText | undefined;
  /** A policy's own denial message, or undefined when it is unknown. */
  policyMessage: (policyId: string) => LocalText | undefined;
}
