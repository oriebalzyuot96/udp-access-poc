import type { Person } from '../../data/interfaces/person.interface';
import type { UdpRecord } from '../../data/interfaces/udp-record.interface';
import type { Portal } from '../../data/enums/portal.enum';
import type { DecideMode } from '../enums/decide-mode.enum';

export interface DecisionInput {
  person: Person;
  permissionKey: string;
  record: UdpRecord;
  portal: Portal;
  actingFor: string | null;
  /** Pretend the policy bundle is older than its staleness bound (step 1). */
  staleInputs: boolean;
  mode: DecideMode;
  /** A list filter: records the caller may not read are left out, not audited one by one as denials. */
  quiet?: boolean;
}
