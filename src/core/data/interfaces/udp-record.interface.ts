import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { Region } from '../enums/region.enum';
import type { RecordStatus } from '../enums/record-status.enum';
import type { OwnerKind } from '../enums/owner-kind.enum';

export interface UdpRecord {
  id: string;
  resource: string;
  title: LocalText;
  region: Region;
  status: RecordStatus;
  ownerKind: OwnerKind;
  ownerId: string;
  recordedBy: string | null;
  fields: Record<string, string>;
}
