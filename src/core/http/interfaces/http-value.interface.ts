import type { LatencyProfile } from '../enums/latency-profile.enum';
import type { SimulatedFault } from '../enums/simulated-fault.enum';
import type { HttpClient } from './http-client.interface';
import type { HttpLogEntry } from './http-log-entry.interface';
import type { TokenClaims } from './token-claims.interface';

export interface HttpValue {
  client: HttpClient;
  log: HttpLogEntry[];
  clearLog: () => void;
  /** The fault the next calls get, set from the API console. */
  fault: SimulatedFault;
  setFault: (fault: SimulatedFault) => void;
  latency: LatencyProfile;
  setLatency: (latency: LatencyProfile) => void;
  /** The current access token's claims, for display. */
  claims: TokenClaims | null;
  accessToken: string | null;
  /** Makes the access token expire now, to watch the auth interceptor refresh it. */
  expireToken: () => void;
}
