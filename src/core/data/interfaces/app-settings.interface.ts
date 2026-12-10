import type { LatencyProfile } from '../../http/enums/latency-profile.enum';

/** public/config/app-settings.json */
export interface AppSettings {
  today: string;
  dataVersion: string;
  defaultLanguage: string;
  loader: { minimumMs: number; slowAfterMs: number };
  features: {
    accessibilityPanel: boolean;
    sound: boolean;
    simulator: boolean;
    customerPortal: boolean;
    audit: boolean;
    scenarios: boolean;
    apiConsole: boolean;
  };
  /** BR-UM-16: establishment and delegation data may be this old (minutes); anything else up to stalenessMinutes. */
  decision: { policyBundle: string; stalenessMinutes: number; establishmentStalenessMinutes: number };
  /** The simulated services (core/http). */
  api: {
    latencyMs: Record<LatencyProfile, number>;
    defaultLatency: LatencyProfile;
    tokenLifetimeMinutes: number;
  };
}
