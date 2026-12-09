import type { Domain } from '../../../core/data/enums/domain.enum';

/** The part of public/data/{en,ar}/services.json the home counters read: a service and its registration status. */
export interface HomeServiceStatus {
  id: string;
  domain: Domain;
  /** in-sync when UAT and production run the same accepted manifest. */
  status: string;
}
