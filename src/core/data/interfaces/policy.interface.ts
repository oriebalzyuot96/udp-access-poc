import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { RecordStatus } from '../enums/record-status.enum';

export interface Policy {
  id: string;
  permission: string;
  name: LocalText;
  /** The record must be in this status. */
  requiresStatus: RecordStatus;
  message: LocalText;
}
