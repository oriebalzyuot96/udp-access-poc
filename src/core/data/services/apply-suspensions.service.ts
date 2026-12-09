import { AssignmentStatus } from '../enums/assignment-status.enum';
import { SuspendReason } from '../enums/suspend-reason.enum';
import type { AccessData } from '../interfaces/access-data.interface';
import type { Suspension } from '../interfaces/suspension.interface';

/**
 * UM-FR-011: a person an administrator suspended has every running assignment suspended until it is restored.
 * Ended assignments stay ended, and assignments already suspended keep their own reason.
 */
export function applySuspensions(data: AccessData, suspensions: Suspension[], today: string): AccessData {
  if (suspensions.length === 0) return data;
  const byPerson = new Map(suspensions.map((s) => [s.personId, s]));
  return {
    ...data,
    assignments: data.assignments.map((a) => {
      const s = byPerson.get(a.personId);
      const running = a.end === null || a.end >= today;
      if (!s || !running || a.status === AssignmentStatus.Suspended) return a;
      return { ...a, status: AssignmentStatus.Suspended, suspendedReason: SuspendReason.ByAdministrator, checkedAt: s.at };
    }),
  };
}
