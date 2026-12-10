import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import type { SubmitApprovalInput } from '../../../core/data/interfaces/submit-approval-input.interface';
import { INTERIM_CHECK_TEXT } from '../constants/interim-check-text.constants';
import { InterimCheckId } from '../enums/interim-check-id.enum';
import { INTERIM_REGION_TEXT } from '../constants/interim-region-text.constants';
import type { InterimDraft } from '../interfaces/interim-draft.interface';

const day = (iso: string): string => iso.slice(0, 10).split('-').reverse().join('.');

/** The approval item of kind interim assignment for a B-06 form: a second admin of the domain approves (B.5). */
export function interimApprovalInput(draft: InterimDraft): SubmitApprovalInput {
  const { person, role, scope } = draft;
  const where =
    scope.kind === ScopeKind.Everywhere
      ? { en: 'everywhere', ar: 'جميع المناطق' }
      : scope.kind === ScopeKind.OrgUnit
        ? { en: 'own unit (follows the person)', ar: 'وحدته (تتبع الشخص)' }
        : scope.kind === ScopeKind.Sector
          ? { en: 'whole sector', ar: 'القطاع كله' }
          : { en: scope.regions.map((r) => INTERIM_REGION_TEXT[r].en).join(', '), ar: scope.regions.map((r) => INTERIM_REGION_TEXT[r].ar).join('، ') };
  return {
    kind: ApprovalKind.InterimAssignment,
    subjectId: person.id,
    title: { en: `Interim: ${role.name.en} for ${person.name.en}`, ar: `مؤقت: ${role.name.ar} لـ ${person.name.ar}` },
    domain: draft.domain.domain,
    risk: draft.risk,
    peopleAffected: 1,
    changes: [
      { en: `Role ${role.name.en}, version ${role.version}`, ar: `الدور ${role.name.ar}، الإصدار ${role.version}` },
      { en: `Scope: ${where.en}`, ar: `النطاق: ${where.ar}` },
      { en: `From ${day(draft.start)} to ${day(draft.end)} (identity governance from ${day(draft.domain.date)})`, ar: `من ${day(draft.start)} إلى ${day(draft.end)} (نظام إدارة الهويات من ${day(draft.domain.date)})` },
      { en: `Justification: ${draft.justification}`, ar: `المبرر: ${draft.justification}` },
    ],
    checks: Object.values(InterimCheckId).map((id) => ({ id, ok: true, text: INTERIM_CHECK_TEXT[id] })),
  };
}
