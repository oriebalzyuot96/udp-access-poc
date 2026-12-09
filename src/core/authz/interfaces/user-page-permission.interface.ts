import type { ActionType } from '../enums/action-type.enum';
import type { PageKey } from '../enums/page-key.enum';

/** One page the user may open, and the actions they may take on it. */
export interface UserPagePermission {
  pageKey: PageKey;
  actions: ActionType[];
}
