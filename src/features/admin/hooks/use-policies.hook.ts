import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import { policiesWithApprovals } from '../utils/policies-with-approvals.util';

// The page's own copy of public/data/{en,ar}/policies.json, kept for the session so the list and the editor
// see the same drafts. Submitting goes through the approvals inbox (useApprovalActions().submitApproval); the status
// each version shows follows its approval item (approved = Published, sent back = Draft), see policiesWithApprovals.
let versions: PolicyDefinition[] | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = (): void => listeners.forEach((l) => l());

/** Every policy version, plus save (adds or replaces one version). null until loaded; [] if the file is missing. */
export function usePolicies() {
  const { approvals } = useAccessStore();
  const list = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => versions,
  );
  useEffect(() => {
    if (versions || loading) return;
    loading = loadBilingualJson<PolicyDefinition[]>('policies')
      .then((data) => {
        versions = Array.isArray(data) ? data : [];
      })
      .catch(() => {
        versions = [];
      })
      .finally(() => {
        loading = null;
        emit();
      });
  }, []);

  const save = (policy: PolicyDefinition): void => {
    const rest = (versions ?? []).filter((p) => !(p.id === policy.id && p.version === policy.version));
    versions = [...rest, policy];
    emit();
  };
  const decided = useMemo(() => (list ? policiesWithApprovals(list, approvals) : list), [list, approvals]);
  return { versions: decided, save };
}
