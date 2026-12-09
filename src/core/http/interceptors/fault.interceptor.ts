import { SimulatedFault } from '../enums/simulated-fault.enum';
import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';

/** Simulation only: asks the backend to fail the call in the way chosen in the API console. Never on a retry. */
export const faultInterceptor = (getFault: () => SimulatedFault): HttpInterceptor => ({
  name: 'fault',
  onRequest: (request, ctx) => {
    const fault = getFault();
    if (fault === SimulatedFault.None || request.meta.retried || request.url.startsWith('/oauth2/')) return request;
    ctx.note(`x-simulate: ${fault}`);
    return { ...request, headers: { ...request.headers, 'x-simulate': fault } };
  },
});
