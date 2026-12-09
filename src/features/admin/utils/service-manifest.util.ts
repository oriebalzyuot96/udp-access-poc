import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import type { ResourceDetail } from '../interfaces/resource-detail.interface';
import type { ServicePermission } from '../interfaces/service-permission.interface';
import type { ServiceRecord } from '../interfaces/service-record.interface';
import { RegistrationResult } from '../enums/registration-result.enum';
import type { ServiceVersion } from '../interfaces/service-version.interface';

/**
 * The manifest of one service version, in the shape of SRS-SS-AUTHZ B.3, rebuilt from what it registered.
 * Read-only: shown to admins, never edited.
 */
export function buildServiceManifest(
  service: ServiceRecord,
  version: ServiceVersion,
  resources: ResourceDetail[],
  permissions: ServicePermission[],
  conflicts: ConflictRule[],
): Record<string, unknown> {
  // Start from what is registered now, undo the accepted versions newer than this one, then apply this version's own diff.
  const keys = new Set(permissions.filter((p) => service.resources.includes(p.resource)).map((p) => p.key));
  for (const newer of service.versions.slice(0, Math.max(0, service.versions.indexOf(version)))) {
    if (newer.result !== RegistrationResult.Accepted) continue;
    newer.added.forEach((k) => keys.delete(k));
    newer.removed.forEach((k) => keys.add(k));
  }
  version.added.forEach((k) => keys.add(k));
  version.removed.forEach((k) => keys.delete(k));

  return {
    service: service.id,
    domain: service.domain,
    version: version.version,
    hash: version.hash,
    resources: service.resources
      .map((key) => resources.find((r) => r.key === key))
      .filter((r): r is ResourceDetail => r !== undefined)
      .map((r) => {
        const actions = [...keys].filter((k) => k.startsWith(`${r.key}:`));
        return {
          name: r.key.split(':')[1],
          ...(r.owner ? { owner: r.owner.attribute } : {}),
          ...(r.parent ? { parent: r.parent.split(':')[1] } : {}),
          attributes: r.attributes.map((a) => a.key),
          filterable: r.attributes.filter((a) => a.filterable).map((a) => a.key),
          ...(r.fields.length > 0 ? { fields: Object.fromEntries(r.fields.map((f) => [f.name, { class: f.fieldClass, mask: f.mask }])) } : {}),
          actions: Object.fromEntries(
            actions.map((k) => {
              const p = permissions.find((x) => x.key === k);
              const conflictsWith = conflicts.filter((c) => c.first === k || c.second === k).map((c) => (c.first === k ? c.second : c.first).split(':')[2]);
              return [
                k.split(':')[2],
                {
                  exposure: p?.exposure ?? ['internal'],
                  sensitivity: p?.sensitivity ?? 'medium',
                  ...(p?.shareable ? { shareable: true } : {}),
                  ...(conflictsWith.length > 0 ? { conflictsWith } : {}),
                },
              ];
            }),
          ),
        };
      }),
  };
}
