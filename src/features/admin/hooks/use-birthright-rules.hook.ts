import { useMemo, useSyncExternalStore } from 'react';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import type { BirthrightDraft } from '../interfaces/birthright-draft.interface';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';
import { birthrightRulesWithApprovals } from '../utils/birthright-rules-with-approvals.util';

// The rule versions of this visit, kept outside the page so they are still there after a trip to the approvals inbox.
let stored: BirthrightRule[] | null = null;
let sequence = 0;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * The rule versions of this session. Published versions are never changed in place: a change or a retirement is a
 * new version. Approval happens in the approvals inbox (submitApproval, kind birthright rule): each version shows the
 * status of its item there (birthrightRulesWithApprovals), so approving it publishes it and retires the version it replaces.
 */
export function useBirthrightRules(initial: BirthrightRule[], today: string) {
  const { approvals } = useAccessStore();
  const raw = useSyncExternalStore(subscribe, () => stored) ?? initial;
  const rules = useMemo(() => birthrightRulesWithApprovals(raw, approvals), [raw, approvals]);

  const setRules = (change: (list: BirthrightRule[]) => BirthrightRule[]): void => {
    stored = change(stored ?? initial);
    listeners.forEach((l) => l());
  };
  const update = (id: string, change: (r: BirthrightRule) => BirthrightRule): void =>
    setRules((list) => list.map((r) => (r.id === id ? change(r) : r)));
  /** The raw version with the status the inbox gave it, so a version sent back can be edited and submitted again. */
  const settle = (id: string): void => {
    const decided = rules.find((r) => r.id === id);
    if (decided) update(id, (r) => ({ ...r, status: decided.status, approvedBy: decided.approvedBy, date: decided.date }));
  };

  const nextVersion = (ruleKey: string): number => Math.max(0, ...rules.filter((r) => r.ruleKey === ruleKey).map((r) => r.version)) + 1;

  return {
    rules,
    /** A new rule, version 1, as a draft. Returns its id. */
    create: (draft: BirthrightDraft, actorId: string): string => {
      const ruleKey = `br-new-${++sequence}`;
      const id = `${ruleKey}-v1`;
      setRules((list) => [...list, { id, ruleKey, version: 1, ...draft, status: BirthrightStatus.Draft, retires: false, createdBy: actorId, date: today, approvedBy: [] }]);
      return id;
    },
    /** Saves a draft; whoever saves it becomes its maker. */
    save: (id: string, draft: BirthrightDraft, actorId: string): void => {
      settle(id);
      update(id, (r) => (r.status === BirthrightStatus.Draft ? { ...r, ...draft, createdBy: actorId, date: today } : r));
    },
    /** A change to a published rule: a new draft version. Returns its id. */
    change: (id: string, actorId: string): string | null => {
      const source = rules.find((r) => r.id === id);
      if (!source || source.status !== BirthrightStatus.Published) return null;
      const version = nextVersion(source.ruleKey);
      const copy: BirthrightRule = { ...source, id: `${source.ruleKey}-v${version}`, version, status: BirthrightStatus.Draft, retires: false, createdBy: actorId, date: today, approvedBy: [] };
      setRules((list) => [...list, copy]);
      return copy.id;
    },
    /** Retiring a published rule: a new version that grants nothing, to be sent for approval at once. */
    retire: (id: string, actorId: string): BirthrightRule | null => {
      const source = rules.find((r) => r.id === id);
      if (!source || source.status !== BirthrightStatus.Published) return null;
      const version = nextVersion(source.ruleKey);
      const copy: BirthrightRule = { ...source, id: `${source.ruleKey}-v${version}`, version, status: BirthrightStatus.InApproval, retires: true, createdBy: actorId, date: today, approvedBy: [] };
      setRules((list) => [...list, copy]);
      return copy;
    },
    /** Marks a draft In approval; the page sends its item to the inbox. */
    submit: (id: string): void => {
      settle(id);
      update(id, (r) => (r.status === BirthrightStatus.Draft ? { ...r, status: BirthrightStatus.InApproval, approvedBy: [], date: today } : r));
    },
  };
}
