import type { MessageAudience } from '../enums/message-audience.enum';
import type { Decision } from './decision.interface';
import type { DecisionFailure } from './decision-failure.interface';

/** The AS-DEC-15 message catalogue bound to the current language (what useUserMessage() returns). */
export interface UserMessageCatalogue {
  forDecision: (decision: Decision, audience: MessageAudience) => string | null;
  forFailure: (failure: DecisionFailure, audience: MessageAudience) => string;
}
