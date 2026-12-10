import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import type { ApprovalDiffLine } from '../../../core/data/interfaces/approval-diff-line.interface';
import type { SubmitApprovalInput } from '../../../core/data/interfaces/submit-approval-input.interface';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import { BirthrightChange } from '../enums/birthright-change.enum';
import { BirthrightScope } from '../enums/birthright-scope.enum';
import type { BirthrightEffect } from '../interfaces/birthright-effect.interface';
import type { BirthrightGrant } from '../interfaces/birthright-grant.interface';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';

const SCOPE: Record<BirthrightScope, LocalText> = {
  [BirthrightScope.OwnUnit]: { en: 'own unit', ar: 'وحدته' },
  [BirthrightScope.Everywhere]: { en: 'everywhere', ar: 'كل المناطق' },
};

/**
 * The approval item of a birthright rule version (B.5, AS-BRT-02): a second admin of the domain, then InfoSec when the
 * version grants a high-risk role. The lines say who it covers, what it grants against the published version,
 * and who gains or loses a role.
 */
export function birthrightApprovalInput(
  rule: BirthrightRule,
  published: BirthrightRule | undefined,
  risk: Sensitivity,
  effects: BirthrightEffect[],
  unitName: (id: string) => LocalText,
  roleName: (id: string) => LocalText,
): SubmitApprovalInput {
  const grantText = (g: BirthrightGrant): LocalText => ({ en: `${roleName(g.roleId).en}, scope ${SCOPE[g.scope].en}`, ar: `${roleName(g.roleId).ar}، النطاق: ${SCOPE[g.scope].ar}` });
  const unit = unitName(rule.unitId);
  const who: LocalText = {
    en: `${rule.title.en}${rule.minGrade === null ? '' : `, grade ${rule.minGrade} and above`}, in ${unit.en}${rule.includeBelow ? ' and the units below' : ''}`,
    ar: `${rule.title.ar}${rule.minGrade === null ? '' : `، الدرجة ${rule.minGrade} فما فوق`}، في ${unit.ar}${rule.includeBelow ? ' والوحدات التابعة' : ''}`,
  };
  const before = published?.grants ?? [];
  const diff: ApprovalDiffLine[] = rule.retires
    ? [{ change: DiffChange.Removed, text: { en: `The rule is retired: it grants nothing any more (${who.en})`, ar: `تُوقف القاعدة: لم تعد تمنح شيئًا (${who.ar})` } }]
    : [
        ...rule.grants.filter((g) => !before.some((b) => b.roleId === g.roleId && b.scope === g.scope)).map((g) => ({ change: before.some((b) => b.roleId === g.roleId) ? DiffChange.Changed : DiffChange.Added, text: grantText(g) })),
        ...before.filter((b) => !rule.grants.some((g) => g.roleId === b.roleId)).map((b) => ({ change: DiffChange.Removed, text: grantText(b) })),
        ...(published && (published.unitId !== rule.unitId || published.minGrade !== rule.minGrade || published.includeBelow !== rule.includeBelow || published.title.en !== rule.title.en)
          ? [{ change: DiffChange.Changed, text: { en: `Covers: ${who.en}`, ar: `تشمل: ${who.ar}` } }]
          : []),
      ];
  const gains = effects.filter((e) => e.change === BirthrightChange.Gain).length;
  const loses = effects.filter((e) => e.change === BirthrightChange.Lose).length;
  const conflicts = effects.filter((e) => e.conflicts.length > 0).length;
  const infoSec = !rule.retires && risk === Sensitivity.High;
  return {
    kind: ApprovalKind.BirthrightRule,
    subjectId: rule.id,
    title: rule.retires
      ? { en: `Retire birthright rule: ${rule.title.en}`, ar: `إيقاف قاعدة الحق التلقائي: ${rule.title.ar}` }
      : { en: `Birthright rule: ${rule.title.en}, version ${rule.version}`, ar: `قاعدة الحق التلقائي: ${rule.title.ar}، الإصدار ${rule.version}` },
    domain: rule.domain,
    risk: rule.retires ? Sensitivity.Low : risk,
    infoSec,
    changes: [{ en: `Covers ${who.en}`, ar: `تشمل ${who.ar}` }],
    diff,
    checks: [
      { id: 'effect', ok: loses === 0, text: { en: `${gains} people gain a role, ${loses} lose one`, ar: `${gains} يكسبون دورًا، و${loses} يفقدون دورًا` } },
      { id: 'conflicts', ok: conflicts === 0, text: conflicts ? { en: `${conflicts} would break a separation-of-duties rule`, ar: `${conflicts} سيخالفون قاعدة فصل المهام` } : { en: 'No conflict with roles they already hold', ar: 'لا تعارض مع الأدوار التي يحملونها' } },
      ...(infoSec ? [{ id: 'high-risk', ok: false, text: { en: 'Grants a high-risk role: InfoSec approves too', ar: 'تمنح دورًا عالي الخطورة: يعتمد أمن المعلومات أيضًا' } }] : []),
    ],
    peopleAffected: gains + loses,
    summary: published
      ? { en: `Published to the identity governance system as a birthright policy, replacing version ${published.version}; the identity governance system provisions the changes.`, ar: `تُنشر في نظام إدارة الهويات كسياسة حق تلقائي بدلًا من الإصدار ${published.version}، ويتولى نظام إدارة الهويات تنفيذ التغييرات.` }
      : null,
  };
}
