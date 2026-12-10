import { AccountStatus } from '../enums/account-status.enum';
import { AssignmentSource } from '../enums/assignment-source.enum';
import { AssignmentStatus } from '../enums/assignment-status.enum';
import { LifecycleKind } from '../enums/lifecycle-kind.enum';
import { ScopeKind } from '../enums/scope-kind.enum';
import { SuspendReason } from '../enums/suspend-reason.enum';
import type { AccessData } from '../interfaces/access-data.interface';
import type { Assignment } from '../interfaces/assignment.interface';
import type { LifecycleEvent } from '../interfaces/lifecycle-event.interface';

const running = (a: Assignment, today: string): boolean => a.status !== AssignmentStatus.Ended && (a.end === null || a.end >= today);

/** One event on the data: the person record from DGE, the assignments from Saviynt. */
function applyOne(data: AccessData, e: LifecycleEvent, today: string): AccessData {
  const day = e.at.slice(0, 10);
  switch (e.kind) {
    case LifecycleKind.Joiner:
    case LifecycleKind.SaviyntGranted: {
      if (!e.roleId) return data;
      const added: Assignment = {
        id: `a-${e.id.toLowerCase()}`,
        personId: e.personId,
        roleId: e.roleId,
        scope: e.region ? { kind: ScopeKind.Region, regions: [e.region] } : { kind: ScopeKind.Everywhere, regions: [] },
        source: e.kind === LifecycleKind.Joiner ? AssignmentSource.Birthright : AssignmentSource.Saviynt,
        start: day,
        end: null,
        approvedBy: e.approvedBy,
        status: AssignmentStatus.Active,
        lastUsed: null,
      };
      return { ...data, assignments: [...data.assignments, added] };
    }
    case LifecycleKind.Mover: {
      const person = data.people.find((p) => p.id === e.personId);
      if (!person || !e.toRegion || person.region === e.toRegion) return data;
      const from = person.region;
      return {
        ...data,
        people: data.people.map((p) => (p.id === e.personId ? { ...p, region: e.toRegion ?? p.region } : p)),
        // AS-ASG-11: an assignment scoped to the former region is suspended and flagged for review in Saviynt; one
        // scoped everywhere moves with the person. Suspending comes first, so the old and new roles never overlap (AC-UM-26).
        assignments: data.assignments.map((a) =>
          a.personId === e.personId && running(a, today) && a.scope.kind === ScopeKind.Region && from && a.scope.regions.includes(from) && !a.scope.regions.includes(e.toRegion!)
            ? { ...a, status: AssignmentStatus.Suspended, suspendedReason: SuspendReason.FormerUnit, checkedAt: e.at }
            : a,
        ),
      };
    }
    case LifecycleKind.Leaver:
      return {
        ...data,
        people: data.people.map((p) => (p.id === e.personId ? { ...p, accountStatus: AccountStatus.Disabled } : p)),
        assignments: data.assignments.map((a) => (a.personId === e.personId && running(a, today) ? { ...a, status: AssignmentStatus.Ended, end: day } : a)),
      };
    case LifecycleKind.SaviyntRemoved:
      return { ...data, assignments: data.assignments.map((a) => (a.id === e.assignmentId ? { ...a, status: AssignmentStatus.Ended, end: day } : a)) };
    case LifecycleKind.Cutover: {
      const matched = new Set(e.matched ?? []);
      const inDomain = new Set(data.people.filter((p) => p.homeDomain === e.domain).map((p) => p.id));
      // AS-AC-14: a matched interim assignment carries on under Saviynt with the same id, with no gap. An unmatched one
      // is suspended; the manager is told and has ten working days to request it in Saviynt (AS-ASG-10, BR-UM-10).
      return {
        ...data,
        assignments: data.assignments.map((a) => {
          if (a.source !== AssignmentSource.Interim || !inDomain.has(a.personId) || !running(a, today)) return a;
          return matched.has(a.id) ? { ...a, source: AssignmentSource.Saviynt } : { ...a, status: AssignmentStatus.Suspended, suspendedReason: SuspendReason.UnmatchedAtCutover, checkedAt: e.at };
        }),
      };
    }
  }
}

/** Plays the session's identity and assignment events, in order, on the loaded data. */
export function applyLifecycle(data: AccessData, events: LifecycleEvent[], today: string): AccessData {
  return events.reduce((d, e) => applyOne(d, e, today), data);
}

/** A short, code-free line for the audit log. */
export function lifecycleDetail(e: Omit<LifecycleEvent, 'id'>): string {
  switch (e.kind) {
    case LifecycleKind.Mover:
      return `→ ${e.toRegion ?? ''}`;
    case LifecycleKind.Leaver:
      return e.urgent ? 'urgent' : 'end of last working day';
    case LifecycleKind.SaviyntRemoved:
      return e.assignmentId ?? '';
    case LifecycleKind.Joiner:
    case LifecycleKind.SaviyntGranted:
      return e.roleId ?? '';
    case LifecycleKind.Cutover:
      return `${e.domain ?? ''} · ${(e.matched ?? []).length} matched`;
  }
}
