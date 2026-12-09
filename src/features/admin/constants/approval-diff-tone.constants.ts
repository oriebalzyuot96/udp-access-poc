import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';

/** How a diff line is marked: its tone and its word (the colour is never the only sign). */
export const APPROVAL_DIFF_MARK: Record<DiffChange, { tone: UiTone; label: TranslationKey }> = {
  [DiffChange.Added]: { tone: UiTone.Success, label: 'approval.diff.added' },
  [DiffChange.Removed]: { tone: UiTone.Danger, label: 'approval.diff.removed' },
  [DiffChange.Changed]: { tone: UiTone.Info, label: 'approval.diff.changed' },
};
