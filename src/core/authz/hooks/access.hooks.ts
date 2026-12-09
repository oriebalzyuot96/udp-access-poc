import { useCallback, useMemo } from 'react';
import type { Person } from '../../data/interfaces/person.interface';
import { useAccessStore } from '../../data/providers/AccessStoreProvider';
import { decide } from '../services/decide.service';
import type { Decision } from '../interfaces/decision.interface';
import type { DecisionInput } from '../interfaces/decision-input.interface';

/** The permissions a staff member holds now through published roles, in any scope. */
export function useHeldPermissions(person: Person | null): Set<string> {
  const { sel } = useAccessStore();
  return useMemo(() => (person ? sel.heldPermissions(person.id) : new Set<string>()), [person, sel]);
}

export const PERM_MANAGE_ROLES = 'platform:role:manage';
export const PERM_APPROVE_ROLES = 'platform:role:approve';

/** decide() bound to the loaded data, the live roles and the policy bundle from the settings file. */
export function useDecide(): (input: DecisionInput) => Decision {
  const { data, sel, roles, settings } = useAccessStore();
  return useCallback(
    (input: DecisionInput) => decide(input, { data, sel, roles, policyBundle: settings.decision.policyBundle }),
    [data, sel, roles, settings.decision.policyBundle],
  );
}
