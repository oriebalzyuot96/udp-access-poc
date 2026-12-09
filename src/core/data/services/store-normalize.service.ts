import { Domain } from '../enums/domain.enum';
import type { Approval } from '../interfaces/approval.interface';
import type { Role } from '../interfaces/role.interface';

/** Fills fields an older or hand-written data file may leave out, so the pages never meet undefined. */
export function normalizeRole(role: Role): Role {
  return {
    ...role,
    summary: role.summary ?? { en: '', ar: '' },
    scopeTypes: role.scopeTypes ?? [],
    owner: role.owner ?? role.createdBy,
    extra: role.extra ?? [],
    reasons: role.reasons ?? [],
    policies: role.policies ?? [],
    baseId: role.baseId ?? null,
  };
}

/** Same for approval items. */
export function normalizeApproval(approval: Approval): Approval {
  return {
    ...approval,
    domain: approval.domain ?? Domain.Platform,
    changes: approval.changes ?? [],
    steps: approval.steps ?? [],
    diff: approval.diff ?? [],
    checks: approval.checks ?? [],
    peopleAffected: approval.peopleAffected ?? null,
    summary: approval.summary ?? null,
    history: approval.history ?? [],
  };
}
