import type { Person } from '../../../core/data/interfaces/person.interface';

/** A staff person as the simulated DGE directory knows them: the person and their work e-mail (UPN). */
export interface StaffAccount {
  person: Person;
  upn: string;
}
