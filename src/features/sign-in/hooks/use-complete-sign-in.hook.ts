import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { AREA_HOME } from '../../../core/routes/constants/routes.constants';
import { RouteArea } from '../../../core/routes/enums/route-area.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';

/** Opens the session for a person, writes the audit event and goes to their home page. */
export function useCompleteSignIn(): (personId: string, detail: string) => void {
  const { signIn } = useSession();
  const { data, dispatch } = useAccessStore();
  const navigate = useNavigate();
  return useCallback(
    (personId, detail) => {
      const person = data.people.find((p) => p.id === personId);
      if (!person) return;
      signIn(person.id);
      dispatch({ type: StoreAction.Audit, event: { at: nowIso(), kind: AuditKind.SignIn, actorId: person.id, subject: person.provider, detail } });
      navigate(AREA_HOME[RouteArea.Portal]);
    },
    [data.people, signIn, dispatch, navigate],
  );
}
