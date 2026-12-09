import type { Person } from '../../data/interfaces/person.interface';
import type { RoutePath } from '../../routes/enums/route-path.enum';
import { PAGE_CLAIMS } from '../constants/page-claims.constants';
import { hasPermissionForActions } from '../services/permission.service';

/** A route the user's permission list lets them open. Routes with no claim are open to every signed-in admin. */
export function canSeePage(path: RoutePath, user: Person | null | undefined): boolean {
  const claim = PAGE_CLAIMS[path];
  if (!claim) return !!user;
  return hasPermissionForActions(user, claim.pageKey, claim.actions);
}
