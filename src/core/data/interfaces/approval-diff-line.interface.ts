import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { DiffChange } from '../enums/diff-change.enum';

/** One line of what changes against the published version. */
export interface ApprovalDiffLine {
  change: DiffChange;
  text: LocalText;
}
