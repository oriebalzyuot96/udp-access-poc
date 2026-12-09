import { LEGACY_ACCOUNTS } from '../constants/mock-directory.constants';
import type { MockState } from '../interfaces/mock-state.interface';

/** A refresh token Entra ID rejects (sessions revoked), so the "session ends" case can be tried from the console (FR-TOK-05). */
export const DEMO_REJECTED_REFRESH_TOKEN = 'rt-demo-rejected';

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
