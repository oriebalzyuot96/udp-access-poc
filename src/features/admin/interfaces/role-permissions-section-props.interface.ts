import type { Role } from '../../../core/data/interfaces/role.interface';
import type { RoleAnalysis } from './role-analysis.interface';

export interface RolePermissionsSectionProps {
  role: Role;
  analysis: RoleAnalysis;
  editable: boolean;
  /** Removes a permission; the tasks that need it go too (AS-TSK-07). */
  onRemove: (key: string) => void;
  /** Adds a direct permission with its reason (AS-TSK-06). */
  onAddDirect: (key: string, reason: string) => void;
}
