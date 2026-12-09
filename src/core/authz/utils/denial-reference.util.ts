import type { Decision } from '../interfaces/decision.interface';

/**
 * NFR-12: a short reference the person quotes to the service desk, which finds the same denial in the audit log.
 * It is derived from the decision itself, so the same denial always shows the same reference.
 */
export function denialReference(decision: Decision): string {
  const text = JSON.stringify(decision.steps);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  return `DEN-${hash.toString(36).toUpperCase().padStart(6, '0').slice(-6)}`;
}
