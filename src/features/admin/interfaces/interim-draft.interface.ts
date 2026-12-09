import type { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import type { Role } from '../../../core/data/interfaces/role.interface';
import type { Scope } from '../../../core/data/interfaces/scope.interface';
import type { SaviyntDomain } from './saviynt-domain.interface';

/** A filled-in B-06 form, ready to become an approval item. */
export interface InterimDraft {
  person: Person;
  role: Role;
  domain: SaviyntDomain;
  scope: Scope;
  start: string;
  end: string;
  justification: string;
  risk: Sensitivity;
}
