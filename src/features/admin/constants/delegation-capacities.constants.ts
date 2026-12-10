import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/**
 * FR-EST-03 / FR-CU-09 / AS-OWN-08 / AS-DLG-09: the capacities the Delegation service records for a person at an
 * establishment, and the platform role each gives. A tenant’s relation always carries an end date. Changing a row is a
 * change request that a second person approves.
 */
export const DELEGATION_CAPACITIES: { id: string; label: TranslationKey; roleId: string; dated: boolean; version: number }[] = [
  { id: 'owner', label: 'capacity.owner', roleId: 'r-customer', dated: false, version: 1 },
  { id: 'co-owner', label: 'capacity.coOwner', roleId: 'r-est-signatory', dated: false, version: 1 },
  { id: 'officer', label: 'capacity.officer', roleId: 'r-est-farm-manager', dated: true, version: 1 },
  { id: 'signatory', label: 'capacity.signatory', roleId: 'r-est-signatory', dated: true, version: 2 },
  { id: 'agent', label: 'capacity.agent', roleId: 'r-est-farm-worker', dated: true, version: 1 },
  { id: 'tenant', label: 'capacity.tenant', roleId: 'r-est-farm-manager', dated: true, version: 1 },
  { id: 'farm-manager', label: 'capacity.farmManager', roleId: 'r-est-farm-manager', dated: true, version: 1 },
  { id: 'farm-worker', label: 'capacity.farmWorker', roleId: 'r-est-farm-worker', dated: true, version: 1 },
];
