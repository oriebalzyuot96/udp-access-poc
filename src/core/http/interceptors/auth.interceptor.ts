import { ApiErrorCode } from '../enums/api-error-code.enum';
import { HttpStatus } from '../enums/http-status.enum';
import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';
import type { TokenHandlers } from '../interfaces/token-handlers.interface';

/**
 * Adds the bearer token. On 401 AUTH_UNAUTHENTICATED it renews the session token once and sends the call again,
 * so the page never sees an expiry (SRS-SS-IAMAUTH 5.7, 10.6). The 401 body is the same for every reason
 * (SDK-AUTH-FR-050), so the client renews on any 401; a second 401 ends the session (FR-TOK-05).
 */
export const authInterceptor = (tokens: TokenHandlers): HttpInterceptor => ({
  name: 'auth',
  onRequest: async (request, ctx) => {
    if (request.meta.anonymous) return request;
    const token = request.meta.bearer ?? (await tokens.getAccessToken());
    if (!token) {
      ctx.note('no session: sent without a token');
      return request;
    }
    ctx.note(request.meta.bearer ? 'authorization: Bearer (token given by the caller)' : 'authorization: Bearer (session token)');
    return { ...request, headers: { ...request.headers, authorization: `Bearer ${token}` } };
  },
  onError: async (error, request, ctx) => {
    const expired = error.status === HttpStatus.Unauthorized && error.code === ApiErrorCode.Unauthenticated;
    if (!expired || request.meta.retried || request.meta.bearer || request.meta.anonymous) {
      if (error.code === ApiErrorCode.LoaInsufficient) ctx.note('403 AUTH_LOA_INSUFFICIENT: MFA or a higher UAE PASS level needed, the portal would redirect to the identity provider');
      throw error;
    }
    ctx.note('401 → using the latest refresh token');
    if (!(await tokens.refresh())) {
      ctx.note('refresh refused → session ended');
      throw error;
    }
    ctx.note('new token issued → sending the call again');
    return ctx.retry(request);
  },
});
