import type { TranslationKey } from '../../i18n/types/translation-key.type';

/** Settings for one call that interceptors read; they are never sent. */
export interface HttpRequestMeta {
  /** No toast for this call, e.g. a background refresh. */
  silent?: boolean;
  /** Toast shown when the call succeeds. */
  successKey?: TranslationKey;
  /** Set on the second attempt after a token refresh, so a call is retried once only. */
  retried?: boolean;
  /** Skip the Authorization header (public endpoints such as the token endpoint). */
  anonymous?: boolean;
  /** Use this token instead of the session's, e.g. to show a forwarded token being refused. */
  bearer?: string;
}
