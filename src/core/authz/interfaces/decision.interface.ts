import type { StepTrace } from './step-trace.interface';
import type { ProtectedField } from '../../data/interfaces/protected-field.interface';

export interface Decision {
  allowed: boolean;
  /** Step 1 refuses without denying (503, not audited as a denial). */
  unavailable: boolean;
  steps: StepTrace[];
  masked: ProtectedField[];
  /** The role that would allow the action, for the explanation. */
  nearestRole: string | null;
}
