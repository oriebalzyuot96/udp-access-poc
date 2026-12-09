import type { AccessData } from '../../data/interfaces/access-data.interface';
import type { AppSettings } from '../../data/interfaces/app-settings.interface';
import type { Selectors } from '../../data/types/selectors.type';
import type { Decision } from '../../authz/interfaces/decision.interface';
import type { DecisionInput } from '../../authz/interfaces/decision-input.interface';
import type { UserMessageCatalogue } from '../../authz/interfaces/user-message-catalogue.interface';
import type { HttpRequest } from './http-request.interface';
import type { MockState } from './mock-state.interface';
import type { TokenClaims } from './token-claims.interface';

export interface MockContext {
  request: HttpRequest;
  params: Record<string, string>;
  query: URLSearchParams;
  body: Record<string, unknown>;
  /** The validated caller, when the route needs one. */
  caller: TokenClaims | null;
  state: MockState;
  data: AccessData;
  sel: Selectors;
  settings: AppSettings;
  decide: (input: DecisionInput) => Decision;
  now: () => number;
  /** The user message catalogue (AS-DEC-15) in the caller's language. */
  messages: UserMessageCatalogue;
}
