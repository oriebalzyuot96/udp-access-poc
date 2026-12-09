import type { Scope } from './scope.interface';
import type { AssignmentSource } from '../enums/assignment-source.enum';

export interface Assignment {
  id: string;
  personId: string;
  roleId: string;
  scope: Scope;
  source: AssignmentSource;
  start: string;
  end: string | null;
}
