import type { HttpError } from '../../../core/http/services/http-error';
import type { Actor } from './actor.interface';
import type { Scenario } from './scenario.interface';

export interface ScenarioLibrary {
  scenarios: Scenario[];
  actorName: (id: string) => string;
  loading: boolean;
  error: HttpError | null;
  reload: () => void;
  actors: Actor[];
}
