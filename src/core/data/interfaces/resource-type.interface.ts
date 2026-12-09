import type { Domain } from '../enums/domain.enum';
import type { LocalText } from '../../i18n/interfaces/local-text.interface';
import type { ProtectedField } from './protected-field.interface';

export interface ResourceType {
  key: string;
  domain: Domain;
  name: LocalText;
  /** Owned resources are filtered by the person's owner set (decision step 6). */
  owned: boolean;
  fields: ProtectedField[];
}
