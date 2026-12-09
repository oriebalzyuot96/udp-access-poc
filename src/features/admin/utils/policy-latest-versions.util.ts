import type { PolicyDefinition } from '../interfaces/policy-definition.interface';

/** One row per policy id: its highest version. */
export function policyLatestVersions(versions: PolicyDefinition[]): PolicyDefinition[] {
  const latest = new Map<string, PolicyDefinition>();
  for (const p of versions) {
    const seen = latest.get(p.id);
    if (!seen || p.version > seen.version) latest.set(p.id, p);
  }
  return [...latest.values()].sort((a, b) => a.id.localeCompare(b.id));
}
