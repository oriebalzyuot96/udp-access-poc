import type { HttpError } from '../services/http-error';
import type { HttpRequest } from './http-request.interface';
import type { HttpResponse } from './http-response.interface';
import type { InterceptorContext } from './interceptor-context.interface';

/**
 * Like Angular's HttpInterceptor: requests pass through the list in order, answers and errors in
 * reverse order. An error handler may recover (return an answer) or throw.
 */
export interface HttpInterceptor {
  name: string;
  onRequest?: (request: HttpRequest, ctx: InterceptorContext) => HttpRequest | Promise<HttpRequest>;
  onResponse?: (response: HttpResponse, request: HttpRequest, ctx: InterceptorContext) => HttpResponse | Promise<HttpResponse>;
  onError?: (error: HttpError, request: HttpRequest, ctx: InterceptorContext) => Promise<HttpResponse>;
}
