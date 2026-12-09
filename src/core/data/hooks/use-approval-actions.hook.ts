import { useMemo } from 'react';
import { useSession } from '../../session/providers/SessionProvider';
import { ApprovalKind } from '../enums/approval-kind.enum';
import { Domain } from '../enums/domain.enum';
import { RoleStatus } from '../enums/role-status.enum';
import { Sensitivity } from '../enums/sensitivity.enum';
import { StoreAction } from '../enums/store-action.enum';
import type { Approval } from '../interfaces/approval.interface';
import type { Role } from '../interfaces/role.interface';
import type { RoleSubmitOptions } from '../interfaces/role-submit-options.interface';
import type { SubmitApprovalInput } from '../interfaces/submit-approval-input.interface';
import { nowIso, useAccessStore } from '../providers/AccessStoreProvider';
import { createApproval } from '../services/approval-path.service';
import { nextStoreId } from '../services/store-id.service';

const newRoleId = (role: Role): string => `r-${role.domain}-${Date.now().toString(36)}`;

/**
 * Everything a page does with approvals, for the signed-in person (the maker or the approver).
 *
 * submitApproval(input) is the one entry point for every item kind of SRS-SS-AUTHZ B.5 (policy, birthright rule,
 * interim assignment, portal group change, share request, registration, aggregated operation, task change, role).
 * It builds the approval path from the kind, domain, risk and flags, adds the item to the inbox and returns it
 * (null when nobody is signed in and no submittedBy is given). The page then shows a toast saying it went for approval.
 */
export function useApprovalActions() {
  const { dispatch, sel } = useAccessStore();
  const { person } = useSession();

  return useMemo(() => {
    const submitApproval = (input: SubmitApprovalInput): Approval | null => {
      const maker = input.submittedBy ?? person?.id;
      if (!maker) return null;
      const approval = createApproval(input, nextStoreId('CR'), maker, nowIso());
      dispatch({ type: StoreAction.SubmitApproval, approval });
      return approval;
    };

    /** Saves a new role or a draft as Draft; returns it with its id. */
    const saveRoleDraft = (role: Role): Role | null => {
      if (!person) return null;
      const saved: Role = { ...role, id: role.id || newRoleId(role), createdBy: role.createdBy || person.id, status: RoleStatus.Draft };
      dispatch({ type: StoreAction.SaveRoleDraft, role: saved, actorId: person.id, at: nowIso() });
      return saved;
    };

    /** Submits a draft (or a new role) for approval; the role is In approval until the path ends. */
    const submitRole = (role: Role, options: RoleSubmitOptions): Approval | null => {
      if (!person) return null;
      const saved: Role = { ...role, id: role.id || newRoleId(role), createdBy: role.createdBy || person.id, status: RoleStatus.Submitted };
      const before = saved.baseId ? (sel.findRole(saved.baseId) ?? null) : null;
      const approval = createApproval(
        {
          kind: ApprovalKind.RoleChange,
          subjectId: saved.id,
          title: before
            ? { en: `Role change: ${saved.name.en}, version ${saved.version}`, ar: `تغيير دور: ${saved.name.ar}، الإصدار ${saved.version}` }
            : { en: `New role: ${saved.name.en}`, ar: `دور جديد: ${saved.name.ar}` },
          domain: saved.domain,
          risk: options.risk,
          infoSec: options.infoSec,
          ownerDomains: options.ownerDomains,
          checks: options.checks,
          peopleAffected: options.peopleAffected ?? null,
          changes: options.changes,
        },
        nextStoreId('CR'),
        person.id,
        nowIso(),
      );
      const withSnapshot: Approval = { ...approval, snapshot: { before, after: saved, retire: false } };
      dispatch({ type: StoreAction.SubmitRole, role: saved, approval: withSnapshot });
      return withSnapshot;
    };

    /** Starts a new version of a published role, or returns the open one. The published version keeps serving. */
    const newRoleVersion = (roleId: string): string | null => {
      const base = sel.findRole(roleId);
      if (!person || !base || base.status !== RoleStatus.Published) return null;
      const newId = `${base.id}-v${base.version + 1}`;
      dispatch({ type: StoreAction.NewRoleVersion, roleId: base.id, newId, actorId: person.id, at: nowIso() });
      return newId;
    };

    /** Sends the retirement of a role with no holders for approval (AS-ROL-07). Returns null when it still has holders. */
    const retireRole = (role: Role, holders: number): Approval | null => {
      if (!person || holders > 0 || role.status !== RoleStatus.Published) return null;
      const approval = createApproval(
        {
          kind: ApprovalKind.RoleChange,
          subjectId: role.id,
          title: { en: `Retire role: ${role.name.en}`, ar: `إيقاف دور: ${role.name.ar}` },
          domain: role.domain,
          risk: Sensitivity.Low,
          ownerDomains: role.domain === Domain.Platform ? [] : [role.domain],
          peopleAffected: 0,
        },
        nextStoreId('CR'),
        person.id,
        nowIso(),
      );
      const withSnapshot: Approval = { ...approval, snapshot: { before: role, after: role, retire: true } };
      dispatch({ type: StoreAction.RetireRole, approval: withSnapshot });
      return withSnapshot;
    };

    const approve = (approvalId: string, note?: string): void => {
      if (person) dispatch({ type: StoreAction.Approve, approvalId, actor: person, at: nowIso(), note });
    };
    /** Comment required; the item goes back to Draft for the maker. */
    const requestChanges = (approvalId: string, note: string): void => {
      if (person) dispatch({ type: StoreAction.RequestChanges, approvalId, actor: person, at: nowIso(), note });
    };
    /** Comment required; the item keeps its history. */
    const reject = (approvalId: string, note: string): void => {
      if (person) dispatch({ type: StoreAction.Reject, approvalId, actor: person, at: nowIso(), note });
    };
    /** The maker takes back an item not yet approved. */
    const withdraw = (approvalId: string): void => {
      if (person) dispatch({ type: StoreAction.Withdraw, approvalId, actorId: person.id, at: nowIso() });
    };

    return { submitApproval, saveRoleDraft, submitRole, newRoleVersion, retireRole, approve, requestChanges, reject, withdraw };
  }, [dispatch, person, sel]);
}
