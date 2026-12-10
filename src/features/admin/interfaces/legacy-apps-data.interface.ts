import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';

/** public/data/{en,ar}/legacy-apps.json: the existing applications whose accounts move to External ID (FRS UC-14). */
export interface LegacyAppsData {
  apps: { udpApps: string; name: LocalText; migrationFrom: string; oldSignInClosed: string; accounts: number; moved: number }[];
}
