import type { ProtectedField } from '../../../core/data/interfaces/protected-field.interface';
import type { ResourceFieldMask } from '../enums/resource-field-mask.enum';

export interface ResourceField extends ProtectedField {
  mask: ResourceFieldMask;
}
