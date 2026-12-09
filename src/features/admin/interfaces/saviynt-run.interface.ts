import type { SaviyntRunKind } from '../enums/saviynt-run-kind.enum';

export interface SaviyntRun {
  id: string;
  at: string;
  kind: SaviyntRunKind;
  received: number;
  changed: number;
  ok: boolean;
}
