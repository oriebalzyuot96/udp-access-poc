import type { Domain } from '../enums/domain.enum';
import type { RoleStatus } from '../enums/role-status.enum';
import type { UserPopulation } from '../enums/user-population.enum';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';

export interface Role {
  id: string;
  domain: Domain;
  name: LocalText;
  version: number;
  status: RoleStatus;
  population: UserPopulation;
  tasks: string[];
  /** Permissions added on top of the tasks, such as field permissions. */
  extra: string[];
  createdBy: string;
}
