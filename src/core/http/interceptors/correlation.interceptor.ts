import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';

/** Gives every call an id that the services log, so one request can be followed end to end. */
export const correlationInterceptor: HttpInterceptor = {
  name: 'correlation',
  onRequest: (request, ctx) => {
    ctx.note(`x-correlation-id: ${request.id}`);
    return { ...request, headers: { ...request.headers, 'x-correlation-id': request.id } };
  },
};
