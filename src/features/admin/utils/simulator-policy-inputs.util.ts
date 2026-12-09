import { Region } from '../../../core/data/enums/region.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import type { Portal } from '../../../core/data/enums/portal.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import type { Scope } from '../../../core/data/interfaces/scope.interface';
import type { UdpRecord } from '../../../core/data/interfaces/udp-record.interface';

/** The registered policy attributes (B.4) for one simulated request, as the Auth SDK would fill them. */
export function simulatorPolicyInputs(person: Person, record: UdpRecord, portal: Portal, actingFor: string | null, scopes: Scope[], today: string): Record<string, string> {
  const regions = new Set<string>();
  for (const s of scopes) (s.kind === ScopeKind.Everywhere ? Object.values(Region) : s.regions).forEach((r) => regions.add(r));
  return {
    'record.status': record.status,
    'record.region': record.region,
    'record.ownerId': record.ownerId,
    'record.ownerKind': record.ownerKind,
    'record.recordedBy': record.recordedBy ?? '',
    'record.submittedBy': record.fields.submittedBy ?? '',
    'record.submittedAt': record.fields.submittedAt ?? '',
    'subject.id': person.id,
    'subject.type': person.population,
    'subject.assurance': person.assurance,
    'assignment.scope.regions': [...regions].join(','),
    'assignment.scope.establishments': actingFor ?? '',
    'context.portal': portal,
    'context.actingFor': actingFor ?? '',
    'context.now': today,
  };
}
