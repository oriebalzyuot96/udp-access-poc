import type { LegacyAccount } from './legacy-account.interface';
import type { PimActivation } from './pim-activation.interface';
import type { TokenClaims } from './token-claims.interface';

/** What the simulated servers remember between calls. Lives in memory; a reload starts again. */
export interface MockState {
  /** Refresh token → its family, whether it was used, and the claims to reissue. */
  refreshTokens: Map<string, { family: string; used: boolean; claims: TokenClaims }>;
  revokedFamilies: Set<string>;
  /** Person → establishment they act for (null: themself). */
  actingFor: Map<string, string | null>;
  pimActivations: PimActivation[];
  legacy: LegacyAccount[];
  counter: number;
}
