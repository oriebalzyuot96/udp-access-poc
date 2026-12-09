import { InterceptorPhase } from '../enums/interceptor-phase.enum';
import { HttpMethod } from '../enums/http-method.enum';
import type { HttpClient } from '../interfaces/http-client.interface';
import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';
import type { HttpLogEntry } from '../interfaces/http-log-entry.interface';
import type { HttpRequest } from '../interfaces/http-request.interface';
import type { HttpRequestInit } from '../interfaces/http-request-init.interface';
import type { HttpResponse } from '../interfaces/http-response.interface';
import type { InterceptorContext } from '../interfaces/interceptor-context.interface';
import type { InterceptorTrace } from '../interfaces/interceptor-trace.interface';
import type { HttpTransport } from '../types/http-transport.type';
import { HttpError } from './http-error';

interface ClientOptions {
  transport: HttpTransport;
  /** Read at every call, so the list can depend on state that changes. */
  interceptors: () => HttpInterceptor[];
  onLog: (entry: HttpLogEntry) => void;
}

let sequence = 0;
const nextId = (): string => `req-${Date.now().toString(36)}-${(++sequence).toString(36)}`;

/** The one way pages talk to services. Pages never call fetch() themselves. */
export function createHttpClient({ transport, interceptors, onLog }: ClientOptions): HttpClient {
  async function send(first: HttpRequest): Promise<HttpResponse> {
    const chain = interceptors();
    const trace: InterceptorTrace[] = [];
    const ctxFor = (name: string, phase: InterceptorPhase): InterceptorContext => ({
      note: (note) => trace.push({ name, phase, note }),
      retry: (request) => send({ ...request, id: nextId(), meta: { ...request.meta, retried: true } }),
    });

    let request = first;
    for (const interceptor of chain) {
      if (interceptor.onRequest) request = await interceptor.onRequest(request, ctxFor(interceptor.name, InterceptorPhase.Request));
    }

    const started = performance.now();
    let response: HttpResponse | null = null;
    let error: HttpError | null = null;
    try {
      response = await transport(request);
      if (response.status >= 400) error = HttpError.fromResponse(response);
    } catch (caught) {
      error = HttpError.from(caught);
    }
    const durationMs = Math.round(performance.now() - started);

    for (const interceptor of [...chain].reverse()) {
      if (!error && response && interceptor.onResponse) {
        response = await interceptor.onResponse(response, request, ctxFor(interceptor.name, InterceptorPhase.Response));
      } else if (error && interceptor.onError) {
        try {
          response = await interceptor.onError(error, request, ctxFor(interceptor.name, InterceptorPhase.Error));
          error = null;
        } catch (caught) {
          error = HttpError.from(caught);
        }
      }
    }

    onLog({
      id: request.id,
      at: new Date().toISOString(),
      request,
      status: error ? error.status : (response?.status ?? 0),
      code: error?.code ?? null,
      response: error ? error.response : response,
      durationMs,
      trace,
    });
    if (error) throw error;
    return response as HttpResponse;
  }

  const request = <T,>(init: HttpRequestInit) =>
    send({ id: nextId(), method: init.method, url: init.url, body: init.body, headers: { ...init.headers }, meta: { ...init.meta } }) as Promise<HttpResponse<T>>;

  return {
    request,
    get: (url, meta) => request({ method: HttpMethod.Get, url, meta }),
    post: (url, body, meta) => request({ method: HttpMethod.Post, url, body, meta }),
    put: (url, body, meta) => request({ method: HttpMethod.Put, url, body, meta }),
  };
}
