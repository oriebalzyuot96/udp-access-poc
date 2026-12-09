import type { Domain } from '../../../core/data/enums/domain.enum';
import type { ServiceStatus } from '../enums/service-status.enum';
import type { ServiceVersion } from './service-version.interface';

/** A service that registers its permissions through the Auth SDK (wireframe B-09). */
export interface ServiceRecord {
  id: string;
  domain: Domain;
  resources: string[];
  uat: string;
  production: string | null;
  status: ServiceStatus;
  lastRegistration: string;
  /** Newest first. */
  versions: ServiceVersion[];
}
