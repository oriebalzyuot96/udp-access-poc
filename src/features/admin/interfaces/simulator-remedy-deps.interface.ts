import type { I18nValue } from '../../../core/i18n/interfaces/i18n-value.interface';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { Selectors } from '../../../core/data/types/selectors.type';
import type { UdpRecord } from '../../../core/data/interfaces/udp-record.interface';

/** What the simulator's remedy texts read. */
export interface SimulatorRemedyDeps {
  t: I18nValue['t'];
  local: I18nValue['local'];
  sel: Selectors;
  record: UdpRecord;
  /** A policy's name, including a draft tried in what-if. */
  policyName: (id: string) => LocalText | undefined;
}
