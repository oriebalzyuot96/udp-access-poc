/**
 * AS-DLG-08: what the Delegation service answered in last night’s comparison, where it differs from what this service
 * holds. Sample: the Delegation service has no interface in this proof of concept.
 */
export const DELEGATION_NIGHTLY: { delegationId: string; serviceSays: 'ended' | 'other-role' | 'missing'; serviceDate: string }[] = [
  { delegationId: 'd-4', serviceSays: 'ended', serviceDate: '2026-12-08' },
  { delegationId: 'd-6', serviceSays: 'missing', serviceDate: '2026-12-09' },
];
