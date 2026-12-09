import { ApiErrorCode } from '../enums/api-error-code.enum';
import { HttpStatus } from '../enums/http-status.enum';
import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';
import type { TokenHandlers } from '../interfaces/token-handlers.interface';

/**
 * Adds the bearer token. On 401 token_expired it renews the token once and sends the call again,
 * so the page never sees the expiry (SRS-SS-IAMAUTH 5.7, 10.6).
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
    const expired = error.status === HttpStatus.Unauthorized && error.code === ApiErrorCode.TokenExpired;
    if (!expired || request.meta.retried || request.meta.bearer || request.meta.anonymous) {
      if (error.status === HttpStatus.Unauthorized && error.code === 'step_up_required') ctx.note('claims challenge: MFA needed, the portal would redirect to Entra ID');
      throw error;
    }
    ctx.note('token expired → using the refresh token');
    if (!(await tokens.refresh())) {
      ctx.note('refresh refused → session ended');
      throw error;
    }
    ctx.note('new token issued → sending the call again');
    return ctx.retry(request);
  },
});
