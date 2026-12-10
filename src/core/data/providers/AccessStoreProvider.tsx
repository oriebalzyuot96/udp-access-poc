import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { UiButton, UiLoader, UiLoaderError, UiLoaderMode } from '../../../shared/ui';
import { useI18n } from '../../i18n/providers/I18nProvider';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import { ApprovalEventKind } from '../enums/approval-event-kind.enum';
import { ApprovalKind } from '../enums/approval-kind.enum';
import { ApprovalStatus } from '../enums/approval-status.enum';
import { AuditKind } from '../enums/audit-kind.enum';
import { AUDIT_SAMPLE } from '../constants/audit-sample.constants';
import { RoleStatus } from '../enums/role-status.enum';
import { loadAppData } from '../services/access-data.service';
import type { AccessData } from '../interfaces/access-data.interface';
import type { AppSettings } from '../interfaces/app-settings.interface';
import { createSelectors } from '../services/access.selectors';
import { applySuspensions } from '../services/apply-suspensions.service';
import { applyLifecycle, lifecycleDetail } from '../services/apply-lifecycle.service';
import { LIFECYCLE_AUDIT } from '../constants/lifecycle-audit.constants';
import { APPROVED_AUDIT } from '../constants/approved-audit.constants';
import { currentStep, mayDecide, mayWithdraw } from '../services/approval-rules.service';
import { nextStoreId } from '../services/store-id.service';
import { normalizeApproval, normalizeRole } from '../services/store-normalize.service';
import type { Approval } from '../interfaces/approval.interface';
import type { AuditEvent } from '../interfaces/audit-event.interface';
import type { Role } from '../interfaces/role.interface';
import type { State } from '../interfaces/state.interface';
import { StoreAction } from '../enums/store-action.enum';
import type { Action } from '../types/action.type';
import type { StoreValue } from '../interfaces/store-value.interface';
import { LoadStatus } from '../enums/load-status.enum';

/** A comment typed in one language is shown as it was typed in both. */
const typed = (text: string): LocalText => ({ en: text, ar: text });

function withAudit(state: State, event: Omit<AuditEvent, 'id'>): State {
  return { ...state, audit: [{ ...event, id: nextStoreId('EV') }, ...state.audit] };
}

const upsertRole = (roles: Role[], role: Role): Role[] => (roles.some((r) => r.id === role.id) ? roles.map((r) => (r.id === role.id ? role : r)) : [...roles, role]);

/** What a closed role item does to the roles: publish (or retire) on approval, back to Draft for the maker otherwise. */
function settleRoles(roles: Role[], approval: Approval, status: ApprovalStatus): Role[] {
  if (approval.kind !== ApprovalKind.RoleChange) return roles;
  const retire = approval.snapshot?.retire ?? false;
  if (status === ApprovalStatus.Approved) {
    if (retire) return roles.map((r) => (r.id === approval.subjectId ? { ...r, status: RoleStatus.Retired } : r));
    const draft = roles.find((r) => r.id === approval.subjectId);
    if (!draft) return roles;
    if (draft.baseId) {
      // A new version replaces the published one under its id; the published one served until now.
      const published: Role = { ...draft, id: draft.baseId, baseId: null, status: RoleStatus.Published };
      return roles.filter((r) => r.id !== draft.id).map((r) => (r.id === draft.baseId ? published : r));
    }
    return roles.map((r) => (r.id === draft.id ? { ...r, status: RoleStatus.Published } : r));
  }
  if (retire) return roles;
  return roles.map((r) => (r.id === approval.subjectId && r.status === RoleStatus.Submitted ? { ...r, status: RoleStatus.Draft } : r));
}

/** Closes an item without approving it: changes requested, rejected or withdrawn. The history is kept. */
function closeItem(state: State, approval: Approval, status: ApprovalStatus, event: ApprovalEventKind, actorId: string, at: string, note: string | null, decided: boolean): State {
  const updated: Approval = {
    ...approval,
    status,
    decidedBy: decided ? actorId : approval.decidedBy,
    history: [...approval.history, { at, actorId, kind: event, note: note ? typed(note) : null }],
  };
  return {
    ...state,
    approvals: state.approvals.map((a) => (a.id === approval.id ? updated : a)),
    roles: settleRoles(state.roles, approval, status),
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case StoreAction.Load:
      return { roles: action.roles.map(normalizeRole), approvals: action.approvals.map(normalizeApproval), audit: AUDIT_SAMPLE, suspensions: [], lifecycle: [] };
    case StoreAction.SaveRoleDraft: {
      const existing = state.roles.find((r) => r.id === action.role.id);
      // Only a draft can change; a published role changes through a new version, an item in approval is withdrawn first.
      if (existing && existing.status !== RoleStatus.Draft) return state;
      const next = { ...state, roles: upsertRole(state.roles, { ...action.role, status: RoleStatus.Draft }) };
      return withAudit(next, { at: action.at, kind: AuditKind.RoleDraftSaved, actorId: action.actorId, subject: action.role.id, detail: `v${action.role.version}` });
    }
    case StoreAction.SubmitRole: {
      const existing = state.roles.find((r) => r.id === action.role.id);
      if (existing && existing.status !== RoleStatus.Draft) return state;
      const next: State = {
        ...state,
        roles: upsertRole(state.roles, { ...action.role, status: RoleStatus.Submitted }),
        approvals: [action.approval, ...state.approvals],
      };
      return withAudit(next, { at: action.approval.submittedAt, kind: AuditKind.RoleSubmitted, actorId: action.approval.submittedBy, subject: action.role.id, detail: action.approval.id });
    }
    case StoreAction.SubmitApproval:
    case StoreAction.RetireRole: {
      const next = { ...state, approvals: [action.approval, ...state.approvals] };
      return withAudit(next, { at: action.approval.submittedAt, kind: AuditKind.ApprovalSubmitted, actorId: action.approval.submittedBy, subject: action.approval.subjectId, detail: action.approval.id });
    }
    case StoreAction.Approve: {
      const approval = state.approvals.find((a) => a.id === action.approvalId);
      // Maker-checker and "each approver acts once": the store refuses too, not only the screen.
      const step = approval ? currentStep(approval) : undefined;
      if (!approval || !step || !mayDecide(approval, action.actor)) return state;
      const actorId = action.actor.id;
      const steps = approval.steps.map((s) => (s.id === step.id ? { ...s, decidedBy: actorId, decidedAt: action.at } : s));
      const last = steps.every((s) => s.decidedBy);
      const history = [...approval.history, { at: action.at, actorId, kind: ApprovalEventKind.Approved, note: action.note?.trim() ? typed(action.note.trim()) : null }];
      const updated: Approval = last
        ? { ...approval, steps, status: ApprovalStatus.Approved, decidedBy: actorId, history: [...history, { at: action.at, actorId, kind: ApprovalEventKind.Published, note: null }] }
        : { ...approval, steps, history };
      let next: State = {
        ...state,
        approvals: state.approvals.map((a) => (a.id === approval.id ? updated : a)),
        roles: last ? settleRoles(state.roles, approval, ApprovalStatus.Approved) : state.roles,
      };
      next = withAudit(next, { at: action.at, kind: AuditKind.ApprovalStepApproved, actorId, subject: approval.subjectId, detail: `${approval.id} ${step.id}` });
      if (last && approval.kind === ApprovalKind.RoleChange) {
        next = withAudit(next, { at: action.at, kind: AuditKind.RoleApproved, actorId, subject: approval.subjectId, detail: approval.id });
        const retire = approval.snapshot?.retire ?? false;
        next = withAudit(next, { at: action.at, kind: retire ? AuditKind.RoleRetired : AuditKind.RolePublished, actorId, subject: approval.subjectId, detail: approval.id });
      } else if (last) {
        next = withAudit(next, { at: action.at, kind: APPROVED_AUDIT[approval.kind], actorId, subject: approval.subjectId, detail: approval.id, correlationId: approval.id });
      }
      return next;
    }
    case StoreAction.RequestChanges:
    case StoreAction.Reject: {
      const approval = state.approvals.find((a) => a.id === action.approvalId);
      // Both need a comment (B.6.8).
      if (!approval || !mayDecide(approval, action.actor) || !action.note.trim()) return state;
      const rejecting = action.type === StoreAction.Reject;
      const next = closeItem(
        state,
        approval,
        rejecting ? ApprovalStatus.Rejected : ApprovalStatus.ChangesRequested,
        rejecting ? ApprovalEventKind.Rejected : ApprovalEventKind.ChangesRequested,
        action.actor.id,
        action.at,
        action.note.trim(),
        true,
      );
      return withAudit(next, {
        at: action.at,
        kind: rejecting ? (approval.kind === ApprovalKind.RoleChange ? AuditKind.RoleRejected : AuditKind.ApprovalChangesRequested) : AuditKind.ApprovalChangesRequested,
        actorId: action.actor.id,
        subject: approval.subjectId,
        detail: approval.id,
      });
    }
    case StoreAction.Withdraw: {
      const approval = state.approvals.find((a) => a.id === action.approvalId);
      if (!approval || !mayWithdraw(approval, action.actorId)) return state;
      const next = closeItem(state, approval, ApprovalStatus.Withdrawn, ApprovalEventKind.Withdrawn, action.actorId, action.at, null, false);
      return withAudit(next, { at: action.at, kind: AuditKind.ApprovalWithdrawn, actorId: action.actorId, subject: approval.subjectId, detail: approval.id });
    }
    case StoreAction.NewRoleVersion: {
      const base = state.roles.find((r) => r.id === action.roleId && r.status === RoleStatus.Published);
      // One open version at a time.
      if (!base || state.roles.some((r) => r.baseId === base.id)) return state;
      const draft: Role = { ...base, id: action.newId, baseId: base.id, version: base.version + 1, status: RoleStatus.Draft, createdBy: action.actorId };
      const next = { ...state, roles: [...state.roles, draft] };
      return withAudit(next, { at: action.at, kind: AuditKind.RoleVersionStarted, actorId: action.actorId, subject: base.id, detail: `v${draft.version}` });
    }
    case StoreAction.Audit:
      return withAudit(state, action.event);
    case StoreAction.SuspendPerson: {
      const next = { ...state, suspensions: [...state.suspensions.filter((s) => s.personId !== action.personId), { personId: action.personId, actorId: action.actorId, at: action.at, reason: action.reason, ended: false }] };
      return withAudit(next, { at: action.at, kind: AuditKind.AccessSuspended, actorId: action.actorId, subject: action.personId, detail: action.reason });
    }
    case StoreAction.RestorePerson: {
      // UC-17: an ended access is not restored here.
      if (state.suspensions.some((s) => s.personId === action.personId && s.ended)) return state;
      const next = { ...state, suspensions: state.suspensions.filter((s) => s.personId !== action.personId) };
      return withAudit(next, { at: action.at, kind: AuditKind.AccessRestored, actorId: action.actorId, subject: action.personId, detail: '' });
    }
    case StoreAction.EndAccess: {
      const next = { ...state, suspensions: [...state.suspensions.filter((s) => s.personId !== action.personId), { personId: action.personId, actorId: action.actorId, at: action.at, reason: action.reason, ended: true }] };
      return withAudit(next, { at: action.at, kind: AuditKind.AccessEnded, actorId: action.actorId, subject: action.personId, detail: action.reason });
    }
    case StoreAction.Lifecycle: {
      const event = { ...action.event, id: nextStoreId('LC') };
      const next = { ...state, lifecycle: [...state.lifecycle, event] };
      return withAudit(next, { at: event.at, kind: LIFECYCLE_AUDIT[event.kind], actorId: event.actorId, subject: event.personId || (event.domain ?? ''), detail: lifecycleDetail(event), correlationId: event.id });
    }
  }
}

const StoreContext = createContext<StoreValue | null>(null);
const FALLBACK_MINIMUM_MS = 500;

/** Loads public/config and public/data, shows the loader meanwhile, then provides the data and the store. */
export function AccessStoreProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [status, setStatus] = useState<LoadStatus>(LoadStatus.Loading);
  const [loaded, setLoaded] = useState<{ settings: AppSettings; data: AccessData } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, dispatch] = useReducer(reducer, { roles: [], approvals: [], audit: [], suspensions: [], lifecycle: [] });

  useEffect(() => {
    const controller = new AbortController();
    const started = performance.now();
    let timer = 0;
    setStatus(LoadStatus.Loading);
    loadAppData(controller.signal)
      .then((result) => {
        // A minimum time on screen, so a fast load does not flash the loader.
        const wait = Math.max(0, (result.settings.loader?.minimumMs ?? FALLBACK_MINIMUM_MS) - (performance.now() - started));
        timer = window.setTimeout(() => {
          setLoaded(result);
          dispatch({ type: StoreAction.Load, roles: result.data.roles, approvals: result.data.approvals });
          setStatus(LoadStatus.Ready);
        }, wait);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error(error);
          setStatus(LoadStatus.Failed);
        }
      });
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const value = useMemo<StoreValue | null>(() => {
    if (!loaded) return null;
    const data = applySuspensions(applyLifecycle(loaded.data, state.lifecycle, loaded.settings.today), state.suspensions);
    return { ...state, data, settings: loaded.settings, sel: createSelectors(data, state.roles, loaded.settings.today), dispatch };
  }, [loaded, state]);

  if (status === LoadStatus.Failed) {
    return <UiLoaderError title={t('loader.errorTitle')} text={t('loader.errorText')} action={<UiButton onClick={retry}>{t('loader.retry')}</UiButton>} />;
  }
  if (status === LoadStatus.Loading || !value) {
    return <UiLoader label={t('loader.loading')} slowLabel={t('loader.slow')} mode={UiLoaderMode.Screen} />;
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAccessStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useAccessStore needs AccessStoreProvider');
  return value;
}

export const nowIso = (): string => new Date().toISOString();
