import type { HttpMethod } from '../../../core/http/enums/http-method.enum';

/** A real call to the simulated services, made when the player reaches the step. */
export interface ScenarioCall {
  method: HttpMethod;
  path: string;
  body?: unknown;
  /** Sent without the session token (public endpoints). */
  anonymous?: boolean;
}
