import type { ActionType } from '../enums/action-type.enum';
import type { PageKey } from '../enums/page-key.enum';

/** What a route needs: the page key and, optionally, actions (any one is enough). View is assumed when none are given. */
export interface PageClaim {
  pageKey: PageKey;
  actions?: ActionType[];
}
