import type { Person } from '../../data/interfaces/person.interface';
import { ROLE_PERMISSIONS } from '../constants/role-permissions.dummy';
import { ActionType } from '../enums/action-type.enum';
import type { PageKey } from '../enums/page-key.enum';
import type { UserPagePermission } from '../interfaces/user-page-permission.interface';

/** The user's permission list: their own if the API sent one, else the dummy list for their admin role. */
export function userPermissions(user: Person | null | undefined): UserPagePermission[] {
  if (!user) return [];
  return user.permissions ?? (user.adminRole ? ROLE_PERMISSIONS[user.adminRole] : []);
}

const cache = new Map<string, boolean>();
let cachedUser: string | null = null;

function cached(user: Person, key: string, check: () => boolean): boolean {
  if (user.id !== cachedUser) {
    cache.clear();
    cachedUser = user.id;
  }
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const result = check();
  cache.set(key, result);
  return result;
}

/** Like Digital Contracts' PermissionService.hasPermission: the page is in the list, and so is the action when one is given. */
export function hasPermission(user: Person | null | undefined, pageKey: PageKey, action?: ActionType): boolean {
  if (!user) return false;
  return cached(user, `${pageKey}:${action ?? '-'}`, () => {
    const page = userPermissions(user).find((p) => p.pageKey === pageKey);
    return !!page && (action === undefined || page.actions.includes(action));
  });
}

/** True when the user holds any one of the actions on the page (View when none are given). */
export function hasPermissionForActions(user: Person | null | undefined, pageKey: PageKey, actions: ActionType[] = []): boolean {
  const wanted = actions.length ? actions : [ActionType.View];
  return wanted.some((a) => hasPermission(user, pageKey, a));
}

export function clearPermissionCache(): void {
  cache.clear();
  cachedUser = null;
}
