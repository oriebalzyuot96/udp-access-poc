import { useCallback } from 'react';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';

/** Logs one use of the simulator in the shared audit trail (B.6.15: "every use is logged"). */
export function useSimulatorAudit(): (subject: string, detail: string) => void {
  const { dispatch } = useAccessStore();
  const { person } = useSession();
  return useCallback(
    (subject: string, detail: string) =>
      dispatch({ type: StoreAction.Audit, event: { at: nowIso(), kind: AuditKind.SimulatorUsed, actorId: person?.id ?? 'unknown', subject, detail } }),
    [dispatch, person],
  );
}
