import type { Domain } from '../../../core/data/enums/domain.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { BirthrightGrant } from './birthright-grant.interface';

/** What the editor changes on a draft version. */
export interface BirthrightDraft {
  domain: Domain;
  /** The designation; empty en means none chosen yet. */
  title: LocalText;
  minGrade: number | null;
  unitId: string;
  includeBelow: boolean;
  grants: BirthrightGrant[];
}
