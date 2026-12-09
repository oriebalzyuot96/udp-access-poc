import type { ResourceType } from '../../../core/data/interfaces/resource-type.interface';
import type { ResourceAttribute } from './resource-attribute.interface';
import type { ResourceField } from './resource-field.interface';
import type { ResourceOwner } from './resource-owner.interface';

/** A resource as its service declared it in the manifest (SRS-SS-AUTHZ B.3). Extra fields of resources.json. */
export interface ResourceDetail extends ResourceType {
  service: string;
  owner: ResourceOwner | null;
  /** The parent resource it inherits ownership from (for example a vaccination from its farm). */
  parent: string | null;
  /** Marked by the domain owner as public reference data: no owner needed (AS-OWN-01). */
  publicReference: boolean;
  attributes: ResourceAttribute[];
  fields: ResourceField[];
}
