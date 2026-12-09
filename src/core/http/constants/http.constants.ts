import { REASON_MESSAGE } from '../../authz/constants/labels.constants';
import type { TranslationKey } from '../../i18n/types/translation-key.type';
import { ApiErrorCode } from '../enums/api-error-code.enum';
import { HttpStatus } from '../enums/http-status.enum';
import { LatencyProfile } from '../enums/latency-profile.enum';
import { SimulatedFault } from '../enums/simulated-fault.enum';

export const API_LOG_LIMIT = 60;
export const ISSUER_WORKFORCE = 'https://login.microsoftonline.com/dge-tenant/v2.0';
export const ISSUER_CUSTOMER = 'https://adafsa-customers.ciamlogin.com/v2.0';
export const PORTAL_CLIENT_ID = 'udp-portal-bff';

/** What each injected fault answers with. Timeout and Offline throw instead. */
export const FAULT_ANSWER: Record<Exclude<SimulatedFault, SimulatedFault.None | SimulatedFault.Timeout | SimulatedFault.Offline>, { status: HttpStatus; code: ApiErrorCode }> = {
  [SimulatedFault.ExpiredToken]: { status: HttpStatus.Unauthorized, code: ApiErrorCode.Unauthenticated },
  [SimulatedFault.Forbidden]: { status: HttpStatus.Forbidden, code: ApiErrorCode.Forbidden },
  [SimulatedFault.RateLimited]: { status: HttpStatus.TooManyRequests, code: ApiErrorCode.RateLimited },
  [SimulatedFault.ServerError]: { status: HttpStatus.ServerError, code: ApiErrorCode.ServerError },
  [SimulatedFault.Unavailable]: { status: HttpStatus.Unavailable, code: ApiErrorCode.Unavailable },
};

export const LATENCY_FALLBACK_MS: Record<LatencyProfile, number> = {
  [LatencyProfile.Fast]: 80,
  [LatencyProfile.Normal]: 350,
  [LatencyProfile.Slow]: 1600,
};

/** The toast for an error code; unknown codes fall back to the status. */
export const ERROR_MESSAGE: Partial<Record<string, TranslationKey>> = {
  ...REASON_MESSAGE,
  [ApiErrorCode.Unauthenticated]: 'http.error.token',
  [ApiErrorCode.Forbidden]: 'http.error.forbidden',
  [ApiErrorCode.LoaInsufficient]: 'http.error.loa',
  [ApiErrorCode.DelegationInvalid]: 'http.error.delegation',
  [ApiErrorCode.DependencyUnavailable]: 'http.error.unavailable',
  [ApiErrorCode.RegistrationConflict]: 'http.error.registration',
  [ApiErrorCode.InvalidGrant]: 'http.error.grant',
  [ApiErrorCode.InvalidScope]: 'http.error.scope',
  [ApiErrorCode.InvalidRequest]: 'http.error.request',
  [ApiErrorCode.PkceRequired]: 'http.error.pkce',
  [ApiErrorCode.RateLimited]: 'http.error.rateLimited',
  [ApiErrorCode.Timeout]: 'http.error.timeout',
  [ApiErrorCode.Offline]: 'http.error.offline',
  [ApiErrorCode.NotFound]: 'http.error.notFound',
  [ApiErrorCode.Unavailable]: 'http.error.unavailable',
};

export const STATUS_MESSAGE: Partial<Record<number, TranslationKey>> = {
  [HttpStatus.NoResponse]: 'http.error.offline',
  [HttpStatus.BadRequest]: 'http.error.request',
  [HttpStatus.Unauthorized]: 'http.error.token',
  [HttpStatus.Forbidden]: 'http.error.forbidden',
  [HttpStatus.NotFound]: 'http.error.notFound',
  [HttpStatus.TooManyRequests]: 'http.error.rateLimited',
  [HttpStatus.ServerError]: 'http.error.server',
  [HttpStatus.Unavailable]: 'http.error.unavailable',
  [HttpStatus.GatewayTimeout]: 'http.error.timeout',
};
