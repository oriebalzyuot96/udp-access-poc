import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';

/** Sends the establishment the customer acts for with every call; step 3 checks it each time (SRS-SS-IAMAUTH 4.5). */
export const actingForInterceptor = (getActingFor: () => string | null): HttpInterceptor => ({
  name: 'acting-for',
  onRequest: (request, ctx) => {
    const establishment = getActingFor();
    if (!establishment || request.headers['x-acting-for']) return request;
    ctx.note(`x-acting-for: ${establishment}`);
    return { ...request, headers: { ...request.headers, 'x-acting-for': establishment } };
  },
});
