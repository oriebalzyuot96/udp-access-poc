import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import type { ResourceDetail } from '../interfaces/resource-detail.interface';
import type { ServicePermission } from '../interfaces/service-permission.interface';
import type { TaskDetail } from '../interfaces/task-detail.interface';

/**
 * Resources, permissions and tasks with the manifest fields the shared store does not type
 * (resources.json, permissions.json and tasks.json carry them), and who uses what.
 */
export function useServiceCatalogue() {
  const { data, roles, sel } = useAccessStore();
  const resources = data.resources as ResourceDetail[];
  const permissions = data.permissions as ServicePermission[];
  const tasks = data.tasks as TaskDetail[];
  const liveRoles = roles.filter((r) => r.status !== RoleStatus.Retired);

  return {
    resources,
    permissions,
    tasks,
    findResource: (key: string): ResourceDetail | undefined => resources.find((r) => r.key === key),
    findPermission: (key: string): ServicePermission | undefined => permissions.find((p) => p.key === key),
    findTask: (id: string): TaskDetail | undefined => tasks.find((t) => t.id === id),
    /** Roles (not retired) that hold a permission, through a task or directly. */
    rolesUsingPermission: (key: string): Role[] => liveRoles.filter((r) => sel.rolePermissions(r).includes(key)),
    rolesUsingTask: (id: string): Role[] => liveRoles.filter((r) => r.tasks.includes(id)),
  };
}
