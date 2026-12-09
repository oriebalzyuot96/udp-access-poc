import type { RegistrationEnvironment } from '../enums/registration-environment.enum';
import type { RegistrationResult } from '../enums/registration-result.enum';

export interface RegistrationLogEntry {
  id: string;
  at: string;
  service: string;
  version: string;
  environment: RegistrationEnvironment;
  hash: string;
  result: RegistrationResult;
}
