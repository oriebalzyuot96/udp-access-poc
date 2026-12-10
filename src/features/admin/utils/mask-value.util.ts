import { ResourceFieldMask } from '../enums/resource-field-mask.enum';

/** A protected value as screens and exports show it to someone who may not see it (AS-FLD-03, UM-FR-046). */
export function maskValue(value: string, mask: ResourceFieldMask): string {
  if (mask === ResourceFieldMask.Last4) return `•••• ${value.replace(/s/g, '').slice(-4)}`;
  return '••••••';
}
