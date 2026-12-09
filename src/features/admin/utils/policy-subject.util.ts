import type { PolicyDefinition } from '../interfaces/policy-definition.interface';

/** The approval subject of one policy version: id@version (each version goes through approval on its own). */
export function policySubject(policy: Pick<PolicyDefinition, 'id' | 'version'>): string {
  return `${policy.id}@${policy.version}`;
}
