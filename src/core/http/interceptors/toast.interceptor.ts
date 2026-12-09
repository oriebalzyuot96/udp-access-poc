import type { TranslationKey } from '../../i18n/types/translation-key.type';
import type { TranslationParams } from '../../i18n/types/translation-params.type';
import { UiTone } from '../../../shared/ui';
import { ERROR_MESSAGE, STATUS_MESSAGE } from '../constants/http.constants';
import { HttpStatus } from '../enums/http-status.enum';
import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';

interface ToastDeps {
  notify: (text: string, tone?: UiTone) => void;
  t: (key: TranslationKey, params?: TranslationParams) => string;
}

/**
 * One place that turns answers into messages: success when the caller asks for one, every error otherwise.
 * A retry (after a token refresh) stays quiet: the original call reports once, whatever happened.
 */
export const toastInterceptor = ({ notify, t }: ToastDeps): HttpInterceptor => ({
  name: 'toast',
  onResponse: (response, request, ctx) => {
    if (request.meta.successKey && !request.meta.silent && !request.meta.retried) {
      notify(t(request.meta.successKey), UiTone.Success);
      ctx.note('success toast');
    }
    return response;
  },
  onError: async (error, request, ctx) => {
    if (!request.meta.silent && !request.meta.retried) {
      const key = ERROR_MESSAGE[error.code] ?? STATUS_MESSAGE[error.status] ?? 'http.error.server';
      const tone = error.status === HttpStatus.NoResponse || error.status >= HttpStatus.ServerError ? UiTone.Danger : UiTone.Warning;
      notify(t('http.toast', { status: error.status || '—', message: t(key) }), tone);
      ctx.note(`error toast: ${error.code}`);
    }
    throw error;
  },
});
