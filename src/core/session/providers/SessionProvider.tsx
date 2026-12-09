import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { StorageKey } from '../../appearance/enums/storage-key.enum';
import { storage } from '../../appearance/services/storage.service';
import { useAccessStore } from '../../data/providers/AccessStoreProvider';
import type { SessionValue } from '../interfaces/session-value.interface';
import type { SavedSession } from '../interfaces/saved-session.interface';

const SessionContext = createContext<SessionValue | null>(null);

/** Sits inside AccessStoreProvider: the people come from public/data/{en,ar}/people.json.
 * A pretend sign-in for the POC: no identity provider is called and nothing is sent anywhere. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<SavedSession>(
    () => storage.read<SavedSession>(StorageKey.Session) ?? { personId: null, actingFor: null },
  );

  const { sel } = useAccessStore();
  const value = useMemo<SessionValue>(() => {
    const save = (next: SavedSession): void => {
      setSaved(next);
      storage.write(StorageKey.Session, next);
    };
    return {
      person: sel.findPerson(saved.personId) ?? null,
      actingFor: saved.actingFor,
      signIn: (personId) => save({ personId, actingFor: null }),
      signOut: () => save({ personId: null, actingFor: null }),
      setActingFor: (actingFor) => save({ ...saved, actingFor }),
    };
  }, [saved, sel]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession needs SessionProvider');
  return value;
}
