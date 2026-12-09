import { LEGACY_ACCOUNTS } from '../constants/mock-directory.constants';
import type { MockState } from '../interfaces/mock-state.interface';

/** A refresh token that was already used, so the reuse case can be tried from the console. */
export const DEMO_USED_REFRESH_TOKEN = 'rt-demo-already-used';

export function createMockState(): MockState {
  return {
    refreshTokens: new Map(),
    revokedFamilies: new Set(),
    actingFor: new Map(),
    pimActivations: [],
    legacy: LEGACY_ACCOUNTS.map((a) => ({ ...a })),
    counter: 0,
  };
}
