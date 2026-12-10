import { AssignmentStatus } from '../enums/assignment-status.enum';
import { DelegationStatus } from '../enums/delegation-status.enum';
import { RoleStatus } from '../enums/role-status.enum';
import { ScopeKind } from '../enums/scope-kind.enum';
import type { AccessData } from '../interfaces/access-data.interface';
import type { Assignment } from '../interfaces/assignment.interface';
import type { Delegation } from '../interfaces/delegation.interface';
import type { Role } from '../interfaces/role.interface';
import type { Scope } from '../interfaces/scope.interface';

/**
 * FR-AZ-03 / AS-ASG-02: whether a scope covers a record. An org-unit scope uses the person’s current region, so it moves
 * with them; a sector scope covers every region for records of the role’s own domain.
 */
export function scopeCovers(scope: Scope, region: string, ctx: { personRegion?: string | null; sameSector?: boolean } = {}): boolean {
  switch (scope.kind) {
    case ScopeKind.Everywhere: return true;
    case ScopeKind.Sector: return ctx.sameSector ?? false;
    case ScopeKind.OrgUnit: return !!ctx.personRegion && ctx.personRegion === region;
    case ScopeKind.Region: return scope.regions.some((r) => r === region);
  }
}

/** Lookups over the loaded data. `roles` is passed separately because roles change at run time. */
export function createSelectors(data: AccessData, roles: Role[], today: string) {
  const findTask = (id: string) => data.tasks.find((t) => t.id === id);

  /** A role's permissions: what its business tasks require, plus any extra field permissions. */
  const rolePermissions = (role: Role): string[] => {
    const keys = new Set<string>(role.extra);
    for (const taskId of role.tasks) for (const key of findTask(taskId)?.requires ?? []) keys.add(key);
    return [...keys].sort();
  };

  const assignmentsOf = (personId: string): Assignment[] => data.assignments.filter((a) => a.personId === personId);
  // A suspended assignment grants nothing until it is restored (AS-ASG-03, UM-FR-011).
  const inEffect = (a: Assignment): boolean => (a.end === null || a.end >= today) && a.status !== AssignmentStatus.Suspended;
  const publishedRole = (id: string): Role | undefined => roles.find((r) => r.id === id && r.status === RoleStatus.Published);

  return {
    today,
    findPerson: (id: string | null | undefined) => data.people.find((p) => p.id === id),
    findPermission: (key: string) => data.permissions.find((p) => p.key === key),
    findResource: (key: string) => data.resources.find((r) => r.key === key),
    findEstablishment: (id: string) => data.establishments.find((e) => e.id === id),
    findRole: (id: string) => roles.find((r) => r.id === id),
    findTask,
    rolePermissions,
    assignmentsOf,
    inEffect,
    publishedRole,
    /** Permissions a staff member holds now through published roles, in any scope. */
    heldPermissions: (personId: string): Set<string> => {
      const held = new Set<string>();
      for (const a of assignmentsOf(personId)) {
        const role = publishedRole(a.roleId);
        if (role && inEffect(a)) rolePermissions(role).forEach((k) => held.add(k));
      }
      return held;
    },
    activeDelegation: (personId: string, establishmentId: string): Delegation | undefined =>
      data.delegations.find(
        (d) => d.personId === personId && d.establishmentId === establishmentId && d.status === DelegationStatus.Active && d.validUntil >= today,
      ),
    delegationsOf: (personId: string): Delegation[] => data.delegations.filter((d) => d.personId === personId),
  };
}
