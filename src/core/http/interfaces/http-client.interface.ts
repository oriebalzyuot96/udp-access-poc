import type { HttpRequestInit } from './http-request-init.interface';
import type { HttpRequestMeta } from './http-request-meta.interface';
import type { HttpResponse } from './http-response.interface';

export interface HttpClient {
  request: <T = unknown>(init: HttpRequestInit) => Promise<HttpResponse<T>>;
  get: <T = unknown>(url: string, meta?: HttpRequestMeta) => Promise<HttpResponse<T>>;
  post: <T = unknown>(url: string, body?: unknown, meta?: HttpRequestMeta) => Promise<HttpResponse<T>>;
  put: <T = unknown>(url: string, body?: unknown, meta?: HttpRequestMeta) => Promise<HttpResponse<T>>;
}
