import type { Decision } from '../../authz/interfaces/decision.interface';
import type { DecisionInput } from '../../authz/interfaces/decision-input.interface';
import type { AccessData } from '../../data/interfaces/access-data.interface';
import type { AppSettings } from '../../data/interfaces/app-settings.interface';
import type { Selectors } from '../../data/types/selectors.type';
import type { LatencyProfile } from '../enums/latency-profile.enum';

/** What the simulated backend reads at each call: the loaded data and the console's latency choice. */
export interface MockBackendEnv {
  data: AccessData;
  sel: Selectors;
  settings: AppSettings;
  decide: (input: DecisionInput) => Decision;
  latency: LatencyProfile;
}
