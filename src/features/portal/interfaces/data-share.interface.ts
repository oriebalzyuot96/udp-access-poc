import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { ShareBasis } from '../enums/share-basis.enum';

/** One recorded sharing of a customer’s data (FR-DP-06): with whom, what, and on which basis. */
export interface DataShare {
  id: string;
  partner: LocalText;
  data: LocalText;
  basis: ShareBasis;
  /** The legal basis reference, or the date consent was given. */
  reference: string;
}
