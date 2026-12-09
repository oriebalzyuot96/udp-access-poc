import type { HttpRequest } from '../interfaces/http-request.interface';
import type { HttpResponse } from '../interfaces/http-response.interface';

/** Sends a request somewhere and returns the answer: here the simulated backend, later fetch(). */
export type HttpTransport = (request: HttpRequest) => Promise<HttpResponse>;
