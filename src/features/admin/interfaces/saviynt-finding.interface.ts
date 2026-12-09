import type { SaviyntFindingKind } from '../enums/saviynt-finding-kind.enum';

export interface SaviyntFinding {
  id: string;
  kind: SaviyntFindingKind;
  personId: string;
  roleId: string;
  /** False when UDP could not apply the change; it is counted as "Failed to apply" (B-19) and retried the next night. */
  applied?: boolean;
}
