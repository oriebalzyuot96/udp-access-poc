/**
 * AS-CMP-01: how each operation that needs other domains’ permissions reads their data, and what it does when part of
 * that data is denied. Declared with the operation’s registration.
 */
export const COMPOSITE_DECLARATIONS: Record<string, { readMode: 'delegated' | 'aggregated'; onPartialDenial: 'refuse' | 'omit' }> = {
  'ah.farm-report': { readMode: 'aggregated', onPartialDenial: 'omit' },
  'fs.conduct-inspection': { readMode: 'delegated', onPartialDenial: 'refuse' },
  'ins.conduct-inspection': { readMode: 'delegated', onPartialDenial: 'refuse' },
};
