import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UdpAccessAction } from '../enums/udp-access-action.enum';

/** The confirmation texts of each action on a user’s access to the UDP (FRS-UDP-UM V1.0 UC-17). */
export const UDP_ACCESS_DIALOG: Record<UdpAccessAction, { title: TranslationKey; lead: TranslationKey }> = {
  [UdpAccessAction.Suspend]: { title: 'udpAccess.dialog.suspend.title', lead: 'udpAccess.dialog.suspend.lead' },
  [UdpAccessAction.Restore]: { title: 'udpAccess.dialog.restore.title', lead: 'udpAccess.dialog.restore.lead' },
  [UdpAccessAction.End]: { title: 'udpAccess.dialog.end.title', lead: 'udpAccess.dialog.end.lead' },
};
