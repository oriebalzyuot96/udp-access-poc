import type { Domain } from '../../../core/data/enums/domain.enum';
import { POLICY_DOMAIN_PREFIX } from '../constants/policy-domain-prefix.constants';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';

/** The next free id in a domain, e.g. AH-POL-04. */
export function policyNextId(domain: Domain, versions: PolicyDefinition[]): string {
  const prefix = `${POLICY_DOMAIN_PREFIX[domain]}-POL-`;
  const used = versions.filter((p) => p.id.startsWith(prefix)).map((p) => Number(p.id.slice(prefix.length)) || 0);
  return `${prefix}${String(Math.max(0, ...used) + 1).padStart(2, '0')}`;
}
