import type { Person } from '../../data/interfaces/person.interface';

export interface SessionValue {
  person: Person | null;
  /** The establishment the customer acts for, or null when acting for themself. */
  actingFor: string | null;
  signIn: (personId: string) => void;
  signOut: () => void;
  setActingFor: (establishmentId: string | null) => void;
}
