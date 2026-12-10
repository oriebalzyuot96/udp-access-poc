import { SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { approvalPath } from '../../../core/data/services/approval-path.service';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { heldTogetherConflicts } from '../utils/held-together.util';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiInlineAlert, UiKeyValue, UiSection, UiTone } from '../../../shared/ui';
import { ROLE_OWNERSHIP_POLICY_ID } from '../constants/role-ownership-policy.constants';
import { useApprovalText } from '../hooks/use-approval-text.hook';
import type { RoleChecksPanelProps } from '../interfaces/role-checks-panel-props.interface';

/** B.6.13 live checks: risk, conflicts, fields revealed, attached policies, holders, and who will approve. */
export function RoleChecksPanel({ role, analysis, holders }: RoleChecksPanelProps) {
  const { t, local } = useI18n();
  const { stepLabel } = useApprovalText();
  const sep = t('common.listSeparator');
  const { data, roles, sel } = useAccessStore();
  const together = heldTogetherConflicts(role, analysis.keys, data, roles, sel.rolePermissions);
  const path = approvalPath({
    kind: ApprovalKind.RoleChange,
    subjectId: role.id,
    title: role.name,
    domain: role.domain,
    risk: analysis.risk,
    infoSec: analysis.infoSec,
    ownerDomains: analysis.ownerDomains,
  });
  const holdersText = !holders
    ? t('builder.check.holdersNew')
    : role.population === UserPopulation.Customer
      ? [holders.byType ? t('roles.holders.byType') : '', holders.delegated ? t('roles.holders.delegated', { count: holders.delegated }) : ''].filter(Boolean).join(sep) || t('roles.holders.none')
      : holders.staff ? t('roles.holders.staff', { count: holders.staff }) : t('roles.holders.none');
  const policyName = (id: string, name: typeof analysis.policies[number]['name']): string =>
    name ? `${local(name)} (${id})` : id === ROLE_OWNERSHIP_POLICY_ID ? `${t('builder.policy.ownership')} (${id})` : id;

  return (
    <UiSection title={t('builder.checks')} icon={IconName.Shield} card live>
      <UiKeyValue
        items={[
          {
            id: 'risk',
            label: t('builder.check.risk'),
            value: (
              <>
                <UiBadge tone={SENSITIVITY_TONE[analysis.risk]}>{t(SENSITIVITY_LABEL[analysis.risk])}</UiBadge> <span className="u-muted">{t('builder.check.riskWhy')}</span>
              </>
            ),
          },
          { id: 'fields', label: t('builder.check.fields'), value: analysis.fields.length ? analysis.fields.map((f) => local(f.label)).join(sep) : t('builder.check.none') },
          { id: 'policies', label: t('builder.check.policies'), value: analysis.policies.length ? analysis.policies.map((p) => policyName(p.id, p.name)).join(sep) : t('builder.check.none') },
          { id: 'holders', label: t('builder.check.holders'), value: holdersText },
          { id: 'approvers', label: t('builder.check.approvers'), value: path.map(stepLabel).join(' → ') },
        ]}
      />
      {analysis.sameHolder.map((c) => (
        <UiInlineAlert key={c.id} tone={UiTone.Danger} live>{t('builder.check.sameHolder', { id: c.id, rule: local(c.name) })}</UiInlineAlert>
      ))}
      {analysis.sameRecord.map((c) => (
        <UiInlineAlert key={c.rule.id} tone={UiTone.Warning}>
          {c.policies.length
            ? t('builder.check.sameRecordPolicy', { id: c.rule.id, rule: local(c.rule.name), policies: c.policies.join(sep) })
            : t('builder.check.sameRecord', { id: c.rule.id, rule: local(c.rule.name) })}
        </UiInlineAlert>
      ))}
      {together.map((x) => (
        <UiInlineAlert key={`${x.other.id}-${x.rule.id}`} tone={UiTone.Warning} icon={IconName.Users}>
          {t('builder.check.heldTogether', { role: local(x.other.name), share: Math.round(x.share * 100), id: x.rule.id, rule: local(x.rule.name) })}
        </UiInlineAlert>
      ))}
      {analysis.sameHolder.length === 0 && analysis.sameRecord.length === 0 && <UiInlineAlert tone={UiTone.Success}>{t('builder.check.noConflicts')}</UiInlineAlert>}
      {analysis.infoSec && <UiInlineAlert tone={UiTone.Info}>{t(role.domain === Domain.Platform ? 'builder.check.infoSecPlatform' : 'builder.check.infoSec')}</UiInlineAlert>}
      {analysis.ownershipRequired && <UiInlineAlert tone={UiTone.Info} icon={IconName.Lock}>{t('builder.check.ownership')}</UiInlineAlert>}
    </UiSection>
  );
}
