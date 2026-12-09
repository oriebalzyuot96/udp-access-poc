import { useMemo } from 'react';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import type { LinkedEstablishment } from '../interfaces/linked-establishment.interface';

/** The establishments the person may act for today: an active, unexpired delegation (FR-EST-01, FR-EST-06). */
export function useLinkedEstablishments(person: Person | null): LinkedEstablishment[] {
  const { sel } = useAccessStore();
  return useMemo(() => {
    if (!person) return [];
    return sel.delegationsOf(person.id).flatMap((delegation) => {
      const establishment = sel.findEstablishment(delegation.establishmentId);
      return establishment && sel.activeDelegation(person.id, delegation.establishmentId) ? [{ delegation, establishment }] : [];
    });
  }, [person, sel]);
}
