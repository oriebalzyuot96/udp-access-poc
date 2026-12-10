import { ApprovalEventKind } from '../enums/approval-event-kind.enum';
import { ApprovalKind } from '../enums/approval-kind.enum';
import { ApprovalStatus } from '../enums/approval-status.enum';
import { ApproverKind } from '../enums/approver-kind.enum';
import { Domain } from '../enums/domain.enum';
import { Sensitivity } from '../enums/sensitivity.enum';
import type { Approval } from '../interfaces/approval.interface';
import type { ApprovalStep } from '../interfaces/approval-step.interface';
import type { SubmitApprovalInput } from '../interfaces/submit-approval-input.interface';

type StepSpec = Pick<ApprovalStep, 'approver' | 'domain'>;

const step = (approver: ApproverKind, domain: Domain | null = null): StepSpec => ({ approver, domain });

/**
 * The approvers of an item, in order, as SRS-SS-AUTHZ B.5 lists them:
 * - role: second admin of the domain, then InfoSec for a high-sensitivity permission with scope Everywhere (AS-ROL-03, 04);
 *   customer or establishment (platform) role: the owner of each domain whose permissions it holds, then InfoSec (AS-ROL-09);
 * - policy: second admin, then InfoSec when it applies to a high-sensitivity permission;
 * - interim assignment: second admin of the domain (AS-ASG-04);
 * - birthright rule: second admin, then InfoSec for a high-risk role (AS-BRT-02);
 * - breaking registration: the admins of each affected domain (role owners);
 * - aggregated operation: the data owner of every source domain, then InfoSec (AS-CMP-06);
 * - portal group change: InfoSec when an external entry is added, otherwise a platform admin;
 * - share request: the data owner of the owning domain (AS-TSK-04);
 * - udp_apps mapping change: Information Security as checker (AS-APP-02);
 * - task change: the owners of the roles using the task, then InfoSec when a role becomes high risk (AS-TSK-05).
 */
export function approvalPath(input: SubmitApprovalInput): StepSpec[] {
  if (input.steps?.length) return input.steps;
  const owners = (input.ownerDomains?.length ? input.ownerDomains : [input.domain]).filter((d, i, all) => all.indexOf(d) === i);
  const infoSec = input.infoSec ? [step(ApproverKind.InfoSec)] : [];
  switch (input.kind) {
    case ApprovalKind.RoleChange:
      if (input.domain === Domain.Platform) {
        const domainOwners = owners.filter((d) => d !== Domain.Platform).map((d) => step(ApproverKind.DomainOwner, d));
        return [...domainOwners, step(ApproverKind.InfoSec)];
      }
      return [step(ApproverKind.DomainAdmin, input.domain), ...infoSec];
    case ApprovalKind.Policy:
    case ApprovalKind.InterimAssignment:
      return [step(ApproverKind.DomainAdmin, input.domain), ...(input.kind === ApprovalKind.Policy ? infoSec : [])];
    case ApprovalKind.BirthrightRule:
      return [step(ApproverKind.DomainAdmin, input.domain), ...(input.infoSec || input.risk === Sensitivity.High ? [step(ApproverKind.InfoSec)] : [])];
    case ApprovalKind.Registration:
      return owners.map((d) => step(ApproverKind.DomainAdmin, d));
    case ApprovalKind.AggregatedOperation:
      return [...owners.map((d) => step(ApproverKind.DomainOwner, d)), step(ApproverKind.InfoSec)];
    case ApprovalKind.PortalGroup:
      return input.infoSec ? [step(ApproverKind.InfoSec)] : [step(ApproverKind.PlatformAdmin)];
    case ApprovalKind.ShareRequest:
      return [step(ApproverKind.DomainOwner, input.domain)];
    case ApprovalKind.TaskChange:
      return [...owners.map((d) => step(ApproverKind.DomainAdmin, d)), ...infoSec];
    case ApprovalKind.CapacityMapping:
      // AS-DLG-09: a capacity → role change is checked by a second person, Information Security.
    case ApprovalKind.AppMapping:
      // AS-APP-02: maker-checker; the platform admin proposes, Information Security checks before it goes in the bundle.
      return [step(ApproverKind.InfoSec)];
    case ApprovalKind.PrivilegedActivation:
      // FR-WF-06 / UC-11: Information Security approves every activation of an admin role.
      return [step(ApproverKind.InfoSec)];
  }
}

/** A new approval item, waiting at its first step. */
export function createApproval(input: SubmitApprovalInput, id: string, makerId: string, at: string): Approval {
  return {
    id,
    kind: input.kind,
    subjectId: input.subjectId,
    title: input.title,
    domain: input.domain,
    submittedBy: input.submittedBy ?? makerId,
    submittedAt: at,
    risk: input.risk,
    status: ApprovalStatus.Waiting,
    decidedBy: null,
    changes: input.changes ?? [],
    steps: approvalPath(input).map((s, i) => ({ ...s, id: `${id}-s${i + 1}`, decidedBy: null, decidedAt: null })),
    diff: input.diff ?? [],
    checks: input.checks ?? [],
    peopleAffected: input.peopleAffected ?? null,
    summary: input.summary ?? null,
    history: [{ at, actorId: input.submittedBy ?? makerId, kind: ApprovalEventKind.Submitted, note: null }],
  };
}
