import { useMemo } from 'react';
import { DecideMode } from '../../../core/authz/enums/decide-mode.enum';
import { useDecide } from '../../../core/authz/hooks/access.hooks';
import type { Decision } from '../../../core/authz/interfaces/decision.interface';
import { Portal } from '../../../core/data/enums/portal.enum';
import type { UdpRecord } from '../../../core/data/interfaces/udp-record.interface';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';

/** The owned records the person may read now, with the decision that says which fields are masked (steps 3, 6, 9). */
export function useVisibleRecords(person: Person | null, actingFor: string | null): { record: UdpRecord; decision: Decision }[] {
  const { data, sel } = useAccessStore();
  const decideFor = useDecide();
  return useMemo(() => {
    if (!person) return [];
    return data.records
      .filter((r) => sel.findResource(r.resource)?.owned)
      .map((record) => ({ record, decision: decideFor({ person, permissionKey: `${record.resource}:read`, record, portal: Portal.Public, actingFor, staleInputs: false, mode: DecideMode.Service }) }))
      .filter((x) => x.decision.allowed);
  }, [person, data.records, sel, decideFor, actingFor]);
}
