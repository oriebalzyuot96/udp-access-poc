import type { LocalText } from '../../i18n/interfaces/local-text.interface';

/** One automatic check result shown to the approver (B.5 "Automatic checks"). */
export interface ApprovalCheck {
  id: string;
  ok: boolean;
  text: LocalText;
}
