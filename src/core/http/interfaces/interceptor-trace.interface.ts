import type { InterceptorPhase } from '../enums/interceptor-phase.enum';

/** One line of "what each interceptor did" for the API console. */
export interface InterceptorTrace {
  name: string;
  phase: InterceptorPhase;
  note: string;
}
