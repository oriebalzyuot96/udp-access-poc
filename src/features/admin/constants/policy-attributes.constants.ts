import { PolicyAttributeKind as K } from '../enums/policy-attribute-kind.enum';
import { PolicyAttributeSource as S } from '../enums/policy-attribute-source.enum';
import type { PolicyAttribute } from '../interfaces/policy-attribute.interface';

/**
 * DUMMY DATA: the registered attributes (B.4 "Attributes"). record.* come from the resource manifests, subject.* from the
 * token, assignment.scope.* from the assignment and context.* from the request. In the real system the manifests list them.
 */
export const POLICY_ATTRIBUTES: readonly PolicyAttribute[] = [
  { key: 'record.status', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordStatus' },
  { key: 'record.region', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordRegion' },
  { key: 'record.ownerId', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordOwnerId' },
  { key: 'record.ownerKind', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordOwnerKind' },
  { key: 'record.recordedBy', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordRecordedBy' },
  { key: 'record.submittedBy', source: S.Record, kind: K.Text, filterable: true, description: 'policy.attr.recordSubmittedBy' },
  { key: 'record.submittedAt', source: S.Record, kind: K.Date, filterable: true, description: 'policy.attr.recordSubmittedAt' },
  { key: 'record.lastApprover', source: S.Record, kind: K.Text, filterable: false, description: 'policy.attr.recordLastApprover' },
  { key: 'subject.id', source: S.Subject, kind: K.Text, filterable: true, description: 'policy.attr.subjectId' },
  { key: 'subject.type', source: S.Subject, kind: K.Text, filterable: true, description: 'policy.attr.subjectType' },
  { key: 'subject.assurance', source: S.Subject, kind: K.Text, filterable: true, description: 'policy.attr.subjectAssurance' },
  { key: 'assignment.scope.regions', source: S.Assignment, kind: K.List, filterable: true, description: 'policy.attr.scopeRegions' },
  { key: 'assignment.scope.establishments', source: S.Assignment, kind: K.List, filterable: true, description: 'policy.attr.scopeEstablishments' },
  { key: 'context.portal', source: S.Context, kind: K.Text, filterable: true, description: 'policy.attr.contextPortal' },
  { key: 'context.actingFor', source: S.Context, kind: K.Text, filterable: true, description: 'policy.attr.contextActingFor' },
  { key: 'context.now', source: S.Context, kind: K.Date, filterable: true, description: 'policy.attr.contextNow' },
];
