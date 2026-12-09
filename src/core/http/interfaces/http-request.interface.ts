import type { HttpMethod } from '../enums/http-method.enum';
import type { HttpRequestMeta } from './http-request-meta.interface';

export interface HttpRequest {
  id: string;
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body?: unknown;
  meta: HttpRequestMeta;
}
