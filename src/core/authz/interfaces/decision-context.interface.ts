import type { AccessData } from '../../data/interfaces/access-data.interface';
import type { Selectors } from '../../data/types/selectors.type';
import type { Role } from '../../data/interfaces/role.interface';

/** What decide() reads besides the request: the loaded data, the lookups and the policy bundle in force. */
export interface DecisionContext {
  data: AccessData;
  sel: Selectors;
  roles: Role[];
  policyBundle: string;
}
