import { useState } from 'react';
import { DecideMode } from '../../../core/authz/enums/decide-mode.enum';
import { useDecide } from '../../../core/authz/hooks/access.hooks';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { Portal } from '../../../core/data/enums/portal.enum';
import { ReasonCode } from '../../../core/data/enums/reason-code.enum';
import { StepResult } from '../../../core/data/enums/step-result.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiButtonVariant, UiInlineAlert, UiKeyValue, UiSection, UiTone } from '../../../shared/ui';
import { LINKED_CUSTOMER_ACCOUNTS } from '../constants/linked-accounts.constants';

const TRY_PERMISSION = 'ah:vaccination:approve';
const TRY_RECORD = 'VAC-0416';

/**
 * IAM AC-18: a staff member who also has a customer account tries an internal approval from the public portal. The
 * public portal’s group does not contain the action, so the request is refused and a security event is recorded.
 */
export function PersonTwoAccounts({ person }: { person: Person }) {
  const { t, local } = useI18n();
  const { data, sel, dispatch } = useAccessStore();
  const decide = useDecide();
  const [result, setResult] = useState<string | null>(null);
  const customerId = LINKED_CUSTOMER_ACCOUNTS[person.id];
  const customer = customerId ? sel.findPerson(customerId) : undefined;
  const record = data.records.find((r) => r.id === TRY_RECORD);
  if (!customer || !record) return null;

  const tryIt = (): void => {
    const decision = decide({ person: customer, permissionKey: TRY_PERMISSION, record, portal: Portal.Public, actingFor: null, staleInputs: false, mode: DecideMode.Service });
    const failed = decision.steps.find((s) => s.result === StepResult.Fail);
    const at = new Date().toISOString();
    if (!decision.allowed && failed?.reason) {
      dispatch({ type: StoreAction.Audit, event: { at, kind: AuditKind.AccessDecisionDenied, actorId: customer.id, subject: TRY_PERMISSION, detail: `${failed.reason} · ${record.id}` } });
      if (failed.reason === ReasonCode.ChannelNotAllowed) dispatch({ type: StoreAction.Audit, event: { at, kind: AuditKind.SecurityChannel, actorId: customer.id, subject: TRY_PERMISSION, detail: `public · ${record.id}` } });
    }
    setResult(decision.allowed ? 'allowed' : failed?.reason ?? 'denied');
  };

  return (
    <UiSection card icon={IconName.Users} title={t('twoAcc.title')} lead={t('twoAcc.lead')}>
      <UiKeyValue
        items={[
          { id: 'staff', label: t('twoAcc.staff'), value: `${local(person.name)} · DGE Entra ID` },
          { id: 'customer', label: t('twoAcc.customer'), value: `${local(customer.name)} · UAE PASS · ${customer.udpCid ?? ''}` },
          { id: 'rule', label: t('twoAcc.rule'), value: t('twoAcc.ruleText') },
        ]}
      />
      <div className="u-cluster"><UiButton variant={UiButtonVariant.Secondary} icon={IconName.Play} onClick={tryIt}>{t('twoAcc.try')}</UiButton></div>
      {result && (result === ReasonCode.ChannelNotAllowed
        ? <UiInlineAlert tone={UiTone.Danger}>{t('twoAcc.refused')}</UiInlineAlert>
        : <UiInlineAlert tone={result === 'allowed' ? UiTone.Warning : UiTone.Info}>{t('twoAcc.other', { reason: result })}</UiInlineAlert>)}
    </UiSection>
  );
}
