import type { OwnerKind } from '../../../core/data/enums/owner-kind.enum';

/** The attribute that names a record's owner (AS-OWN-01). */
export interface ResourceOwner {
  attribute: string;
  kind: OwnerKind;
}
