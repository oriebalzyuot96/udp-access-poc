import type { RegistrationLogEntry } from './registration-log-entry.interface';
import type { ServiceRecord } from './service-record.interface';

/** public/data/{en,ar}/services.json */
export interface ServiceRegistryData {
  services: ServiceRecord[];
  log: RegistrationLogEntry[];
}
