import type { Role } from '../../../core/data/interfaces/role.interface';
import type { RoleAnalysis } from './role-analysis.interface';
import type { RoleHolders } from './role-holders.interface';

export interface RoleChecksPanelProps {
  role: Role;
  analysis: RoleAnalysis;
  holders: RoleHolders | null;
}
