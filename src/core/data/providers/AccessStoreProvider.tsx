import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { UiButton, UiLoader, UiLoaderError, UiLoaderMode } from '../../../shared/ui';
import { useI18n } from '../../i18n/providers/I18nProvider';
import { ApprovalKind } from '../enums/approval-kind.enum';
import { ApprovalStatus } from '../enums/approval-status.enum';
import { AuditKind } from '../enums/audit-kind.enum';
import { RoleStatus } from '../enums/role-status.enum';
import { Sensitivity } from '../enums/sensitivity.enum';
import { loadAppData } from '../services/access-data.service';
import type { AccessData } from '../interfaces/access-data.interface';
import type { AppSettings } from '../interfaces/app-settings.interface';
import { createSelectors } from '../services/access.selectors';
import type { Approval } from '../interfaces/approval.interface';
import type { AuditEvent } from '../interfaces/audit-event.interface';
import type { Role } from '../interfaces/role.interface';
import type { State } from '../interfaces/state.interface';
import { StoreAction } from '../enums/store-action.enum';
import type { Action } from '../types/action.type';
import type { StoreValue } from '../interfaces/store-value.interface';
import { LoadStatus } from '../enums/load-status.enum';

let sequence = 1100;
const nextId = (prefix: string): string => `${prefix}-${++sequence}`;

function withAudit(state: State, event: Omit<AuditEvent, 'id'>): State {
  return { ...state, audit: [{ ...event, id: nextId('EV') }, ...state.audit] };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case StoreAction.Load:
      return { roles: action.roles, approvals: action.approvals, audit: [] };
    case StoreAction.SubmitRole: {
      const role: Role = { ...action.role, status: RoleStatus.Submitted };
      const exists = state.roles.some((r) => r.id === role.id);
      const approval: Approval = {
        id: nextId('CR'),
        kind: ApprovalKind.RoleChange,
        subjectId: role.id,
        title: { en: `${exists ? 'Role change' : 'New role'}: ${role.name.en}`, ar: `${exists ? 'تغيير دور' : 'دور جديد'}: ${role.name.ar}` },
        submittedBy: action.actorId,
        submittedAt: action.at,
        risk: Sensitivity.High,
        status: ApprovalStatus.Waiting,
        decidedBy: null,
        changes: role.tasks.map((t) => ({ en: `Task ${t}`, ar: `المهمة ${t}` })),
      };
      const next: State = {
        ...state,
        roles: exists ? state.roles.map((r) => (r.id === role.id ? role : r)) : [...state.roles, role],
        approvals: [approval, ...state.approvals],
      };
      return withAudit(next, { at: action.at, kind: AuditKind.RoleSubmitted, actorId: action.actorId, subject: role.id, detail: approval.id });
    }
    case StoreAction.Decide: {
      const approval = state.approvals.find((a) => a.id === action.approvalId);
      // Maker-checker: the store refuses too, not only the screen.
      if (!approval || approval.status !== ApprovalStatus.Waiting || approval.submittedBy === action.actorId) return state;
      const status = action.approve ? ApprovalStatus.Approved : ApprovalStatus.Rejected;
      let next: State = {
        ...state,
        approvals: state.approvals.map((a) => (a.id === approval.id ? { ...a, status, decidedBy: action.actorId } : a)),
      };
      if (approval.kind === ApprovalKind.RoleChange) {
        next = {
          ...next,
          roles: next.roles.map((r) => (r.id === approval.subjectId ? { ...r, status: action.approve ? RoleStatus.Published : RoleStatus.Draft } : r)),
        };
      }
      next = withAudit(next, { at: action.at, kind: action.approve ? AuditKind.RoleApproved : AuditKind.RoleRejected, actorId: action.actorId, subject: approval.subjectId, detail: approval.id });
      if (action.approve && approval.kind === ApprovalKind.RoleChange) {
        next = withAudit(next, { at: action.at, kind: AuditKind.RolePublished, actorId: action.actorId, subject: approval.subjectId, detail: approval.id });
      }
      return next;
    }
    case StoreAction.Audit:
      return withAudit(state, action.event);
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
  const [state, dispatch] = useReducer(reducer, { roles: [], approvals: [], audit: [] });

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
    return { ...state, data: loaded.data, settings: loaded.settings, sel: createSelectors(loaded.data, state.roles, loaded.settings.today), dispatch };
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
