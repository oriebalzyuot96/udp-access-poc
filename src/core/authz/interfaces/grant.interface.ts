import type { Role } from '../../data/interfaces/role.interface';
import type { Scope } from '../../data/interfaces/scope.interface';

export interface Grant {
  id: string;
  role: Role;
  scope: Scope;
}
