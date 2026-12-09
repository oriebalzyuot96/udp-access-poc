import type { SaviyntFindingKind } from '../enums/saviynt-finding-kind.enum';

export interface SaviyntFinding {
  id: string;
  kind: SaviyntFindingKind;
  personId: string;
  roleId: string;
}
