import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { ApprovalEventKind } from '../enums/approval-event-kind.enum';

/** One line of an item's history, with the comment given on request changes or reject. */
export interface ApprovalEvent {
  at: string;
  actorId: string;
  kind: ApprovalEventKind;
  note: LocalText | null;
}
