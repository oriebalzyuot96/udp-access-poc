import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { MatchBasis } from '../enums/match-basis.enum';
import type { MatchDecision } from '../enums/match-decision.enum';

/** public/data/{en,ar}/legacy-apps.json: the existing applications whose accounts move to External ID (FRS UC-14). */
export interface LegacyAppsData {
  apps: { udpApps: string; name: LocalText; migrationFrom: string; oldSignInClosed: string; accounts: number; moved: number }[];
  accounts: { username: string; udpApps: string; personId: string; udpCid: string; linkedRecord: string | null }[];
  matches: { id: string; first: { udpApps: string; username: string }; second: { udpApps: string; username: string }; basis: MatchBasis; decision: MatchDecision }[];
}
