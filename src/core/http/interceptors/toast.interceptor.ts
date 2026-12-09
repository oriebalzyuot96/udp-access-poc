import type { TranslationKey } from '../../i18n/types/translation-key.type';
import type { TranslationParams } from '../../i18n/types/translation-params.type';
import { UiTone } from '../../../shared/ui';
import { MessageAudience } from '../../authz/enums/message-audience.enum';
import type { DecisionFailure } from '../../authz/interfaces/decision-failure.interface';
import { ReasonCode } from '../../data/enums/reason-code.enum';
import { ERROR_MESSAGE, STATUS_MESSAGE } from '../constants/http.constants';
import { HttpStatus } from '../enums/http-status.enum';
import type { ApiErrorBody } from '../interfaces/api-error-body.interface';
import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';
import type { HttpError } from '../services/http-error';

interface ToastDeps {
  notify: (text: string, tone?: UiTone) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
  /** The AS-DEC-15 catalogue: the text a person sees for a denied decision. */
  failureMessage: (failure: DecisionFailure, audience: MessageAudience) => string;
}

const REASONS: ReadonlySet<string> = new Set(Object.values(ReasonCode));

/**
 * The message of an error, never a reason code or trace (AS-DEC-15):
 * - a service that already answered in the person's language (Content-Language, public portal) gives its plain message;
 * - a decision reason (admin-portal callers) goes through the catalogue for staff, naming the role that would allow it;
 * - anything else uses the message of its error code or status.
 */
function errorText(error: HttpError, deps: ToastDeps): string {
  const body = (error.response?.body ?? null) as Partial<ApiErrorBody> | null;
  if (error.response?.headers['content-language'] && typeof body?.message === 'string' && body.message) return body.message;
  // Staff callers get the decision reason next to the AUTH_* code; older answers put it in the code itself.
  const reason = typeof body?.reason === 'string' && REASONS.has(body.reason) ? body.reason : REASONS.has(error.code) ? error.code : null;
  if (reason) {
    const roleId = typeof body?.nearestRole === 'string' ? body.nearestRole : null;
    return deps.failureMessage({ reason: reason as ReasonCode, roleId }, MessageAudience.Staff);
  }
  return deps.t(ERROR_MESSAGE[error.code] ?? STATUS_MESSAGE[error.status] ?? 'http.error.server');
}

/**
 * One place that turns answers into messages: success when the caller asks for one, every error otherwise.
 * A retry (after a token refresh) stays quiet: the original call reports once, whatever happened.
 */
export const toastInterceptor = (deps: ToastDeps): HttpInterceptor => ({
  name: 'toast',
  onResponse: (response, request, ctx) => {
    if (request.meta.successKey && !request.meta.silent && !request.meta.retried) {
      deps.notify(deps.t(request.meta.successKey), UiTone.Success);
      ctx.note('success toast');
    }
    return response;
  },
  onError: async (error, request, ctx) => {
    if (!request.meta.silent && !request.meta.retried) {
      const tone = error.status === HttpStatus.NoResponse || error.status >= HttpStatus.ServerError ? UiTone.Danger : UiTone.Warning;
      deps.notify(deps.t('http.toast', { status: error.status || '—', message: errorText(error, deps) }), tone);
      ctx.note(`error toast: ${error.code}`);
    }
    throw error;
  },
});
