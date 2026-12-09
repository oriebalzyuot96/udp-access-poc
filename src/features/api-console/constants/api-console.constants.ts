import { LatencyProfile } from '../../../core/http/enums/latency-profile.enum';
import { SimulatedFault } from '../../../core/http/enums/simulated-fault.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { BearerChoice } from '../enums/bearer-choice.enum';
import { EndpointGroup } from '../enums/endpoint-group.enum';

/** In a preset body, replaced by the session's access token before sending. */
export const SESSION_TOKEN_PLACEHOLDER = '{{session_token}}';

export const FAULT_LABEL: Record<SimulatedFault, TranslationKey> = {
  [SimulatedFault.None]: 'api.fault.none',
  [SimulatedFault.ExpiredToken]: 'api.fault.expired',
  [SimulatedFault.Forbidden]: 'api.fault.forbidden',
  [SimulatedFault.RateLimited]: 'api.fault.rateLimited',
  [SimulatedFault.ServerError]: 'api.fault.server',
  [SimulatedFault.Unavailable]: 'api.fault.unavailable',
  [SimulatedFault.Timeout]: 'api.fault.timeout',
  [SimulatedFault.Offline]: 'api.fault.offline',
};

export const LATENCY_LABEL: Record<LatencyProfile, TranslationKey> = {
  [LatencyProfile.Fast]: 'api.latency.fast',
  [LatencyProfile.Normal]: 'api.latency.normal',
  [LatencyProfile.Slow]: 'api.latency.slow',
};

export const BEARER_LABEL: Record<BearerChoice, TranslationKey> = {
  [BearerChoice.Session]: 'api.bearer.session',
  [BearerChoice.Returned]: 'api.bearer.returned',
  [BearerChoice.None]: 'api.bearer.none',
};

export const GROUP_LABEL: Record<EndpointGroup, TranslationKey> = {
  [EndpointGroup.Tokens]: 'api.group.tokens',
  [EndpointGroup.Identity]: 'api.group.identity',
  [EndpointGroup.Establishments]: 'api.group.establishments',
  [EndpointGroup.Authorization]: 'api.group.authorization',
  [EndpointGroup.Services]: 'api.group.services',
  [EndpointGroup.Privileged]: 'api.group.privileged',
  [EndpointGroup.Operations]: 'api.group.operations',
};
