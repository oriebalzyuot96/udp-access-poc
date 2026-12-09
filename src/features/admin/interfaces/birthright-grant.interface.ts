import type { BirthrightScope } from '../enums/birthright-scope.enum';

/** One role a birthright rule grants, with its scope. */
export interface BirthrightGrant {
  roleId: string;
  scope: BirthrightScope;
}
