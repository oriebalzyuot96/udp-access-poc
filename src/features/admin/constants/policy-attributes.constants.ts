import { PolicyAttributeKind as K } from '../enums/policy-attribute-kind.enum';
import { PolicyAttributeSource as S } from '../enums/policy-attribute-source.enum';
import type { PolicyAttribute } from '../interfaces/policy-attribute.interface';

/**
 * DUMMY DATA: the registered attributes (B.4 "Attributes"). record.* come from the resource manifests, subject.* from the
 * token, assignment.scope.* from the assignment and context.portal / context.actingFor from the request. Of the record
 * attributes, only those the manifest declares filterable (status, region, ownerRef) can narrow a list.
 */
export const POLICY_ATTRIBUTES: readonly PolicyAttribute[] = [
  { key: 'record.status', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordStatus' },
  { key: 'record.region', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordRegion' },
  { key: 'record.ownerRef', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordOwnerRef' },
  { key: 'record.recordedBy', source: S.Record, kind: K.Text, filterable: false, description: 'policy.attr.recordRecordedBy' },
  { key: 'subject.id', source: S.Subject, kind: K.Text, filterable: true, description: 'policy.attr.subjectId' },
  { key: 'subject.orgUnit', source: S.Subject, kind: K.Text, filterable: true, description: 'policy.attr.subjectOrgUnit' },
  { key: 'assignment.scope.regions', source: S.Assignment, kind: K.List, filterable: true, description: 'policy.attr.scopeRegions' },
  { key: 'context.portal', source: S.Context, kind: K.Text, filterable: true, description: 'policy.attr.contextPortal' },
  { key: 'context.actingFor', source: S.Context, kind: K.Text, filterable: true, description: 'policy.attr.contextActingFor' },
];
