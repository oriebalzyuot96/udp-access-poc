import type { DiffChange } from '../../../core/data/enums/diff-change.enum';

/** One line of a role's difference against its published version, ready to show. */
export interface RoleDiffLine {
  id: string;
  change: DiffChange;
  text: string;
}
