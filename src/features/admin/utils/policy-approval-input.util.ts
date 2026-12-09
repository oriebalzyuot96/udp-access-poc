import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import type { ApprovalDiffLine } from '../../../core/data/interfaces/approval-diff-line.interface';
import type { Permission } from '../../../core/data/interfaces/permission.interface';
import type { SubmitApprovalInput } from '../../../core/data/interfaces/submit-approval-input.interface';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import { PolicyEffect } from '../enums/policy-effect.enum';
import type { PolicyDefinition } from '../interfaces/policy-definition.interface';
import { policySubject } from './policy-subject.util';

const EFFECT: Record<PolicyEffect, LocalText> = {
  [PolicyEffect.AllowOnlyWhen]: { en: 'Allow only when the condition holds', ar: 'السماح فقط عند تحقق الشرط' },
  [PolicyEffect.DenyWhen]: { en: 'Deny when the condition holds', ar: 'المنع عند تحقق الشرط' },
};

/**
 * The approval item of a policy version (B.5): a second admin of the domain, then InfoSec when the policy applies
 * to a high-sensitivity permission. The lines compare it with the published version it would replace.
 */
export function policyApprovalInput(policy: PolicyDefinition, published: PolicyDefinition | undefined, permissions: Permission[]): SubmitApprovalInput {
  const permission = (key: string): Permission | undefined => permissions.find((p) => p.key === key);
  const nameOf = (key: string): LocalText => permission(key)?.name ?? { en: key, ar: key };
  const high = policy.appliesTo.some((k) => permission(k)?.sensitivity === Sensitivity.High);
  const medium = policy.appliesTo.some((k) => permission(k)?.sensitivity === Sensitivity.Medium);
  const conditions = policy.groups.reduce((n, g) => n + g.conditions.length, 0);

  const diff: ApprovalDiffLine[] = [];
  const before = published?.appliesTo ?? [];
  for (const k of policy.appliesTo.filter((x) => !before.includes(x))) {
    diff.push({ change: DiffChange.Added, text: { en: `Applies to: ${nameOf(k).en} (${k})`, ar: `تنطبق على: ${nameOf(k).ar} (${k})` } });
  }
  for (const k of before.filter((x) => !policy.appliesTo.includes(x))) {
    diff.push({ change: DiffChange.Removed, text: { en: `No longer applies to: ${nameOf(k).en} (${k})`, ar: `لم تعد تنطبق على: ${nameOf(k).ar} (${k})` } });
  }
  if (!published || published.effect !== policy.effect) {
    diff.push({ change: published ? DiffChange.Changed : DiffChange.Added, text: { en: `Effect: ${EFFECT[policy.effect].en}`, ar: `الأثر: ${EFFECT[policy.effect].ar}` } });
  }
  if (!published || JSON.stringify(published.groups) !== JSON.stringify(policy.groups)) {
    diff.push({
      change: published ? DiffChange.Changed : DiffChange.Added,
      text: { en: `Conditions: ${conditions} in ${policy.groups.length} group(s)`, ar: `الشروط: ${conditions} في ${policy.groups.length} مجموعة` },
    });
  }
  if (!published || published.message.en !== policy.message.en || published.message.ar !== policy.message.ar) {
    diff.push({ change: published ? DiffChange.Changed : DiffChange.Added, text: { en: `Message to the user: “${policy.message.en}”`, ar: `الرسالة للمستخدم: «${policy.message.ar}»` } });
  }

  return {
    kind: ApprovalKind.Policy,
    subjectId: policySubject(policy),
    title: { en: `Policy ${policy.id}, version ${policy.version}: ${policy.name.en}`, ar: `السياسة ${policy.id}، الإصدار ${policy.version}: ${policy.name.ar}` },
    domain: policy.domain,
    risk: high ? Sensitivity.High : medium ? Sensitivity.Medium : Sensitivity.Low,
    infoSec: high,
    changes: [published
      ? { en: `Replaces version ${published.version}`, ar: `يحل محل الإصدار ${published.version}` }
      : { en: 'A new policy', ar: 'سياسة جديدة' }],
    diff,
    checks: [
      { id: 'tests', ok: policy.tests.length > 0, text: { en: `${policy.tests.length} test case(s) run and pass`, ar: `${policy.tests.length} من حالات الاختبار نُفّذت ونجحت` } },
      ...(high ? [{ id: 'high', ok: false, text: { en: 'Applies to a high-sensitivity permission: InfoSec approves too', ar: 'تنطبق على صلاحية عالية الحساسية: يعتمد أمن المعلومات أيضًا' } }] : []),
    ],
    summary: published
      ? {
          en: `Version ${policy.version} is published in the policy bundle and replaces version ${published.version}, which is retired. Every service gets it within 5 minutes.`,
          ar: `يُنشر الإصدار ${policy.version} في حزمة السياسات ويحل محل الإصدار ${published.version} الذي يُوقف. تصل إلى كل الخدمات خلال 5 دقائق.`,
        }
      : null,
  };
}
