/** A short unique id for a new condition, group or test inside one policy. */
export function policyNewId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
