import type { HttpRequest } from './http-request.interface';
import type { HttpResponse } from './http-response.interface';
import type { InterceptorTrace } from './interceptor-trace.interface';

export interface HttpLogEntry {
  id: string;
  at: string;
  request: HttpRequest;
  status: number;
  code: string | null;
  response: HttpResponse | null;
  durationMs: number;
  trace: InterceptorTrace[];
}
