import { FAULT_ANSWER, LATENCY_FALLBACK_MS } from '../constants/http.constants';
import { ApiErrorCode } from '../enums/api-error-code.enum';
import { HttpStatus } from '../enums/http-status.enum';
import { SimulatedFault } from '../enums/simulated-fault.enum';
import type { HttpRequest } from '../interfaces/http-request.interface';
import type { HttpResponse } from '../interfaces/http-response.interface';
import type { MockBackendEnv } from '../interfaces/mock-backend-env.interface';
import type { MockResult } from '../interfaces/mock-result.interface';
import type { MockRoute } from '../interfaces/mock-route.interface';
import type { TokenClaims } from '../interfaces/token-claims.interface';
import type { HttpTransport } from '../types/http-transport.type';
import { HttpError } from './http-error';
import { MOCK_ROUTES } from './mock-routes.service';
import { createMockState } from './mock-state.service';
import { decodeToken } from './token.service';

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function match(route: MockRoute, path: string): Record<string, string> | null {
  const want = route.path.split('/');
  const got = path.split('/');
  if (want.length !== got.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < want.length; i++) {
    const segment = want[i] ?? '';
    const actual = got[i] ?? '';
    if (segment.startsWith(':')) params[segment.slice(1)] = decodeURIComponent(actual);
    else if (segment !== actual) return null;
  }
  return params;
}

const errorResult = (status: number, error: string, message?: string): MockResult => ({ status, body: { error, message } });

/**
 * One 401 body for every authentication failure, so a caller cannot learn why (VE-001, VE-002, SDK-AUTH-FR-050).
 * The real reason goes only to the simulator's own header, a reviewer aid a real API never sends.
 */
const unauthenticated = (diagnostic: string): { result: MockResult } => ({
  result: { status: HttpStatus.Unauthorized, body: { error: ApiErrorCode.Unauthenticated }, headers: { 'x-poc-diagnostic': diagnostic, 'www-authenticate': 'Bearer' } },
});

/** Checks the bearer token the way the BFF and each API do (SRS-SS-IAMAUTH 5.7). */
function authenticate(request: HttpRequest, route: MockRoute, now: number): { caller: TokenClaims } | { result: MockResult } {
  const header = request.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) return unauthenticated('token missing');
  const claims = decodeToken(header.slice(7));
  if (!claims) return unauthenticated('signature or format not valid');
  if (claims.exp * 1000 <= now) return unauthenticated('token expired');
  if (claims.aud !== route.audience) {
    // AC-13: a token issued for another API is refused and logged as a security event.
    return unauthenticated(`security event: aud is ${claims.aud}, this API accepts ${route.audience}`);
  }
  return { caller: claims };
}

/**
 * Stands in for the real services: same paths, same status codes, same error bodies. Replace it with
 * a fetch() transport to call real APIs; pages and interceptors stay as they are.
 */
export function createMockBackend(env: () => MockBackendEnv): HttpTransport {
  const state = createMockState();

  return async (request): Promise<HttpResponse> => {
    const started = performance.now();
    const current = env();
    const latencies = current.settings.api?.latencyMs ?? LATENCY_FALLBACK_MS;
    const fault = (request.headers['x-simulate'] as SimulatedFault | undefined) ?? SimulatedFault.None;

    if (fault === SimulatedFault.Offline) throw new HttpError(HttpStatus.NoResponse, ApiErrorCode.Offline);
    await wait(latencies[current.latency] ?? 0);
    if (fault === SimulatedFault.Timeout) {
      await wait(latencies.slow ?? 1500);
      throw new HttpError(HttpStatus.GatewayTimeout, ApiErrorCode.Timeout);
    }

    const respond = (result: MockResult): HttpResponse => ({
      status: result.status,
      body: result.body,
      headers: { 'content-type': 'application/json', 'x-correlation-id': request.headers['x-correlation-id'] ?? '', ...result.headers },
      durationMs: Math.round(performance.now() - started),
    });

    if (fault !== SimulatedFault.None) {
      const answer = FAULT_ANSWER[fault];
      const extra: Record<string, string> = fault === SimulatedFault.RateLimited ? { 'retry-after': '30' } : {};
      return respond({ status: answer.status, body: { error: answer.code, message: `Simulated: ${fault}` }, headers: extra });
    }

    const url = new URL(request.url, 'https://udp.local');
    const route = MOCK_ROUTES.find((r) => r.method === request.method && match(r, url.pathname));
    if (!route) return respond(errorResult(HttpStatus.NotFound, ApiErrorCode.NotFound, `${request.method} ${url.pathname} does not exist`));

    const now = Date.now();
    let caller: TokenClaims | null = null;
    if (route.audience) {
      const auth = authenticate(request, route, now);
      if ('result' in auth) return respond(auth.result);
      caller = auth.caller;
    }

    try {
      const result = await route.handle({
        request,
        params: match(route, url.pathname) ?? {},
        query: url.searchParams,
        body: request.body && typeof request.body === 'object' ? (request.body as Record<string, unknown>) : {},
        caller,
        state,
        data: current.data,
        sel: current.sel,
        settings: current.settings,
        decide: current.decide,
        messages: current.messages,
        now: () => Date.now(),
      });
      return respond(result);
    } catch (error) {
      return respond(errorResult(HttpStatus.ServerError, ApiErrorCode.ServerError, error instanceof Error ? error.message : undefined));
    }
  };
}
