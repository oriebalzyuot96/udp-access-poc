import type { ScopeKind } from '../enums/scope-kind.enum';
import type { Region } from '../enums/region.enum';

export interface Scope {
  kind: ScopeKind;
  regions: Region[];
}
