import type { HttpRequest } from './http-request.interface';
import type { HttpResponse } from './http-response.interface';

export interface InterceptorContext {
  /** Adds a line to the call's trace. */
  note: (text: string) => void;
  /** Sends the request again through the whole chain. */
  retry: (request: HttpRequest) => Promise<HttpResponse>;
}
