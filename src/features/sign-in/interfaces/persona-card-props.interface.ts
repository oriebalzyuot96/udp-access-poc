import type { Person } from '../../../core/data/interfaces/person.interface';

export interface PersonaCardProps {
  person: Person;
  onSignIn: (person: Person) => void;
}
