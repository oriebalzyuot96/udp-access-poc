import { useSession } from '../../session/providers/SessionProvider';
import type { ActionType } from '../enums/action-type.enum';
import type { PageKey } from '../enums/page-key.enum';
import { hasPermission, hasPermissionForActions } from '../services/permission.service';

/** Checks for the signed-in user: can(page) to open a page, can(page, action) to show a button. */
export function usePermission() {
  const { person } = useSession();
  return {
    can: (pageKey: PageKey, action?: ActionType) => hasPermission(person, pageKey, action),
    canAny: (pageKey: PageKey, actions: ActionType[]) => hasPermissionForActions(person, pageKey, actions),
  };
}
