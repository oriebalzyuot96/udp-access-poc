import type { HttpInterceptor } from '../interfaces/http-interceptor.interface';

/** Tells the services which language to answer in. */
export const languageInterceptor = (getLanguage: () => string): HttpInterceptor => ({
  name: 'language',
  onRequest: (request, ctx) => {
    const lang = getLanguage();
    ctx.note(`accept-language: ${lang}`);
    return { ...request, headers: { ...request.headers, 'accept-language': lang } };
  },
});
