import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { PortalGroupData } from '../interfaces/portal-group-data.interface';
import type { PortalGroupEntry } from '../interfaces/portal-group-entry.interface';
import { portalEntriesWithApprovals } from '../utils/portal-entries-with-approvals.util';

// Kept for the whole visit, so an entry sent to InfoSec is still there after a trip to the approvals inbox.
let groups: PortalGroupData | null = null;
let loading = false;
const listeners = new Set<() => void>();
const publish = (next: PortalGroupData | null): void => {
  groups = next;
  listeners.forEach((l) => l());
};
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/**
 * The portal resource groups (dummy data); data is null until loaded, or if the file is missing.
 * External entries go through the approvals inbox (kind portal group change); each pending entry follows its item.
 */
export function usePortalGroups() {
  const { approvals } = useAccessStore();
  const raw = useSyncExternalStore(subscribe, () => groups);
  useEffect(() => {
    if (groups || loading) return;
    loading = true;
    loadBilingualJson<PortalGroupData>('portal-groups')
      .then(publish)
      .catch(() => publish(null))
      .finally(() => { loading = false; });
  }, []);
  const data = useMemo(() => (raw ? { ...raw, entries: portalEntriesWithApprovals(raw.entries, approvals) } : null), [raw, approvals]);

  /** Replaces the entries (with the decisions the inbox already made folded in). */
  const setEntries = (change: (entries: PortalGroupEntry[]) => PortalGroupEntry[]): void => {
    if (!groups) return;
    publish({ ...groups, entries: change(portalEntriesWithApprovals(groups.entries, approvals)) });
  };
  return { data, setEntries };
}
