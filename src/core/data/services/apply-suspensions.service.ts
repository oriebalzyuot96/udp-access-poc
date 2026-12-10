import type { AccessData } from '../interfaces/access-data.interface';
import type { Suspension } from '../interfaces/suspension.interface';

/**
 * FRS-UDP-UM V1.0 10.1 and UM-FR-038: the status of the access to the UDP is kept apart from each role assignment.
 * A suspension does not change any assignment; decide() refuses every protected operation while the access is not active,
 * and a restoration makes usable again only what is still valid at that time.
 */
export function applySuspensions(data: AccessData, suspensions: Suspension[]): AccessData {
  return suspensions.length === 0 ? data : { ...data, accessHolds: suspensions };
}
