import type { HttpMethod } from '../enums/http-method.enum';
import type { HttpRequestMeta } from './http-request-meta.interface';

export interface HttpRequestInit {
  method: HttpMethod;
  url: string;
  body?: unknown;
  headers?: Record<string, string>;
  meta?: HttpRequestMeta;
}
