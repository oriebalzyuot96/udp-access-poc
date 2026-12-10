import type { AlternativeRouteRow } from '../interfaces/alternative-route-row.interface';
import type { LegacyReconciliationRow } from '../interfaces/legacy-reconciliation-row.interface';

/** Sample reconciliation counts per existing application (FRS-UDP-UM V1.0 10.6). Labelled as sample on screen. */
export const LEGACY_RECONCILIATION: LegacyReconciliationRow[] = [
  { udpApps: 'training', linked: 1102, conflicting: 31, assisted: 64, excluded: 18, unresolved: 25, critical: 0, shared: 0 },
  { udpApps: 'supplier-dashboard', linked: 146, conflicting: 9, assisted: 22, excluded: 4, unresolved: 199, critical: 12, shared: 7 },
  { udpApps: 'self-inspection', linked: 0, conflicting: 0, assisted: 0, excluded: 0, unresolved: 910, critical: 0, shared: 0 },
  { udpApps: 'scime', linked: 0, conflicting: 0, assisted: 0, excluded: 0, unresolved: 220, critical: 0, shared: 3 },
];

/** Sample alternative identity routes approved by Information Security (FRS-UDP-UM V1.0 UM-FR-031, UM-OP-25). */
export const ALTERNATIVE_ROUTES: AlternativeRouteRow[] = [
  { id: 'alt-1', population: 'extReport.route.partners', reference: 'ISEC-ALT-2026-004', until: '2027-12-31', users: 2 },
  { id: 'alt-2', population: 'extReport.route.legacy', reference: 'ISEC-ALT-2026-007', until: '2027-03-01', users: 1358 },
];
