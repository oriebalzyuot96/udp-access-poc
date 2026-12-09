import type { Domain } from '../enums/domain.enum';
import type { RoleStatus } from '../enums/role-status.enum';
import type { ScopeKind } from '../enums/scope-kind.enum';
import type { UserPopulation } from '../enums/user-population.enum';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { RoleReason } from './role-reason.interface';

/** A role (AS-ROL-02): names in both languages, description, owner, population, scope types and version. */
export interface Role {
  id: string;
  domain: Domain;
  name: LocalText;
  /** The description. */
  summary: LocalText;
  version: number;
  status: RoleStatus;
  population: UserPopulation;
  /** The scope types the role may be assigned with. Empty for customer roles (they work on owned records). */
  scopeTypes: ScopeKind[];
  /** Person id of the role owner. */
  owner: string;
  tasks: string[];
  /** Permissions added directly on top of the tasks, each with a reason. */
  extra: string[];
  reasons: RoleReason[];
  /** Attached policy ids. Customer roles on owned resources always carry the ownership policy (AS-OWN-06). */
  policies: string[];
  createdBy: string;
  /** For a new version: the id of the published role it will replace once approved. */
  baseId?: string | null;
}
