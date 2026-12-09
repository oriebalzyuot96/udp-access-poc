import { ApiErrorCode } from '../enums/api-error-code.enum';
import type { HttpResponse } from '../interfaces/http-response.interface';
import type { ApiErrorBody } from '../interfaces/api-error-body.interface';

/** A call that did not succeed: a 4xx/5xx answer, a timeout or no network (status 0). */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly response: HttpResponse | null;

  constructor(status: number, code: string, response: HttpResponse | null = null) {
    super(`${status} ${code}`);
    this.status = status;
    this.code = code;
    this.response = response;
  }

  static fromResponse(response: HttpResponse): HttpError {
    const body = response.body as Partial<ApiErrorBody> | null;
    return new HttpError(response.status, typeof body?.error === 'string' ? body.error : ApiErrorCode.ServerError, response);
  }

  static from(error: unknown): HttpError {
    return error instanceof HttpError ? error : new HttpError(0, ApiErrorCode.Offline);
  }
}
