import type { PolicyDefinition } from '../interfaces/policy-definition.interface';

/** A policy version as one value for a drop-down: `AH-POL-03@1`. */
export function simulatorPolicyRef(policy: Pick<PolicyDefinition, 'id' | 'version'>): string {
  return `${policy.id}@${policy.version}`;
}
