import { AdminRole } from '../../authz/enums/admin-role.enum';
import { ApprovalStatus } from '../enums/approval-status.enum';
import { ApproverKind } from '../enums/approver-kind.enum';
import { Domain } from '../enums/domain.enum';
import type { Approval } from '../interfaces/approval.interface';
import type { ApprovalStep } from '../interfaces/approval-step.interface';
import type { Person } from '../interfaces/person.interface';

/** The step that waits for a decision now; undefined once the item is closed. */
export function currentStep(approval: Approval): ApprovalStep | undefined {
  return approval.status === ApprovalStatus.Waiting ? approval.steps.find((s) => !s.decidedBy) : undefined;
}

/** True when the person holds the admin role a step asks for, in the step's domain. */
export function fitsStep(step: Pick<ApprovalStep, 'approver' | 'domain'>, person: Person | null | undefined): boolean {
  if (!person?.adminRole) return false;
  const role = person.adminRole;
  const inDomain = step.domain !== null && (person.adminDomains ?? []).includes(step.domain);
  switch (step.approver) {
    case ApproverKind.DomainAdmin:
      return step.domain === Domain.Platform ? role === AdminRole.PlatformAdmin : (role === AdminRole.DomainAdmin || role === AdminRole.DomainOwner) && inDomain;
    case ApproverKind.DomainOwner:
      return step.domain === Domain.Platform ? role === AdminRole.PlatformAdmin : role === AdminRole.DomainOwner && inDomain;
    case ApproverKind.InfoSec:
      return role === AdminRole.InfoSec;
    case ApproverKind.PlatformAdmin:
      return role === AdminRole.PlatformAdmin;
  }
}

/**
 * May this person decide the item now? It waits, its current step fits them, they are not the maker (AS-BR-04)
 * and they have not acted on an earlier step (each approver acts once).
 */
export function mayDecide(approval: Approval, person: Person | null | undefined): boolean {
  const step = currentStep(approval);
  if (!step || !person) return false;
  if (approval.submittedBy === person.id) return false;
  if (approval.steps.some((s) => s.decidedBy === person.id)) return false;
  return fitsStep(step, person);
}

/** The maker may withdraw an item that is not yet approved. */
export function mayWithdraw(approval: Approval, personId: string | null | undefined): boolean {
  return approval.status === ApprovalStatus.Waiting && !!personId && approval.submittedBy === personId;
}
