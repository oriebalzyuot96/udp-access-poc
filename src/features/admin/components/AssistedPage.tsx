import { useState } from 'react';
import { AssistedMethod } from '../../../core/http/enums/assisted-method.enum';
import { ASSISTED_OTP } from '../../../core/http/constants/mock-directory.constants';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { AuditMode } from '../../../core/data/enums/audit-mode.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { UdpRecord } from '../../../core/data/interfaces/udp-record.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiDropdown, UiInlineAlert, UiSection, UiSegmented, UiTable, UiTag, UiInput, UiTone, useToast } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { ASSISTED_SERVICES } from '../constants/assisted-services.constants';

type ServiceRow = (typeof ASSISTED_SERVICES)[number];

const STATUS_LABEL: Record<string, TranslationKey | undefined> = { approved: 'assisted.status.approved', submitted: 'assisted.status.submitted', draft: 'assisted.status.draft', active: 'assisted.status.active' };

/**
 * SRS-SS-IAMAUTH 5.13 FR-AST-01 / FR-AST-02, IAM UT-11: a service-centre employee serves a walk-in customer. The
 * customer confirms with a UAE PASS approval or a one-time code; the employee then sees that customer’s own records only
 * and only the services allowed in assisted mode. Every step is audited with both people.
 */
export function AssistedPage() {
  const { t, local } = useI18n();
  const { data, sel, dispatch } = useAccessStore();
  const { person: me } = useSession();
  const { notify } = useToast();
  const [customerId, setCustomerId] = useState('');
  const [method, setMethod] = useState<AssistedMethod>(AssistedMethod.UaePass);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [sessionFor, setSessionFor] = useState<string | null>(null);

  const customers = data.people.filter((p) => p.population === UserPopulation.Customer && p.udpCid);
  const customer = sessionFor ? sel.findPerson(sessionFor) : undefined;
  const records = sessionFor ? data.records.filter((r) => r.ownerKind === 'person' && r.ownerId === sessionFor) : [];
  const permName = (key: string): string => { const p = data.permissions.find((x) => x.key === key); return p ? local(p.name) : key; };

  const audit = (kind: AuditKind, subject: string, detail: string): void => {
    if (!me) return;
    dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind, actorId: me.id, subject, detail, mode: AuditMode.Assisted, actedFor: subject } });
  };

  const start = (): void => {
    if (!customerId) return setError(t('assisted.err.customer'));
    if (method === AssistedMethod.Otp && otp.trim() !== ASSISTED_OTP) return setError(t('assisted.err.otp'));
    setError('');
    setSessionFor(customerId);
    audit(AuditKind.AssistedStarted, customerId, method);
    notify(t('assisted.started'), UiTone.Success);
  };
  const end = (): void => {
    if (sessionFor) audit(AuditKind.AssistedEnded, sessionFor, t('assisted.endedDetail'));
    setSessionFor(null);
    setOtp('');
  };

  return (
    <Page title={t('assisted.title')} lead={t('assisted.lead')} source="SRS-SS-IAMAUTH 5.13 · FR-AST-01 · FR-AST-02 · UT-11">
      {!customer ? (
        <UiSection card icon={IconName.Users} title={t('assisted.start.title')} lead={t('assisted.start.lead')}>
          <UiDropdown
            label={t('assisted.customer')}
            value={customerId}
            onChange={setCustomerId}
            emptyLabel={t('assisted.customer.pick')}
            options={customers.map((p) => ({ value: p.id, label: local(p.name), hint: p.udpCid ?? undefined }))}
          />
          <UiSegmented
            label={t('assisted.method')}
            value={method}
            onChange={setMethod}
            options={[
              { value: AssistedMethod.UaePass, label: t('assisted.method.uaePass') },
              { value: AssistedMethod.Otp, label: t('assisted.method.otp') },
            ]}
          />
          {method === AssistedMethod.UaePass
            ? <UiInlineAlert>{t('assisted.uaePass.note')}</UiInlineAlert>
            : <UiInput dir="ltr" maxLength={6} label={t('assisted.otp')} placeholder={t('assisted.otp.placeholder')} hint={t('assisted.otp.hint')} value={otp} onChange={setOtp} inputMode="numeric" />}
          {error && <UiInlineAlert tone={UiTone.Danger}>{error}</UiInlineAlert>}
          <div className="u-cluster">
            <UiButton icon={IconName.Check} onClick={start}>{t('assisted.start')}</UiButton>
          </div>
        </UiSection>
      ) : (
        <>
          <UiInlineAlert tone={UiTone.Info} icon={IconName.Users}>
            {t('assisted.banner', { customer: local(customer.name), me: me ? local(me.name) : '' })}
          </UiInlineAlert>
          <UiSection card icon={IconName.Clipboard} title={t('assisted.records.title')} lead={t('assisted.records.lead')}>
            {records.length === 0 ? <p>{t('assisted.records.none')}</p> : (
              <UiTable<UdpRecord>
                caption={t('assisted.records.title')}
                rows={records}
                rowKey={(r) => r.id}
                columns={[
                  { id: 'id', header: t('assisted.col.record'), rowHeader: true, cell: (r) => <UiTag>{r.id}</UiTag> },
                  { id: 'title', header: t('assisted.col.title'), primary: true, cell: (r) => local(r.title) },
                  { id: 'status', header: t('assisted.col.status'), cell: (r) => { const k = STATUS_LABEL[r.status]; return k ? t(k) : r.status; } },
                ]}
              />
            )}
            <UiInlineAlert>{t('assisted.records.note')}</UiInlineAlert>
          </UiSection>
          <UiSection card icon={IconName.List} title={t('assisted.services.title')} lead={t('assisted.services.lead')}>
            <UiTable<ServiceRow>
              caption={t('assisted.services.title')}
              rows={ASSISTED_SERVICES}
              rowKey={(s) => s.permission}
              columns={[
                { id: 'service', header: t('assisted.col.service'), rowHeader: true, primary: true, cell: (s) => permName(s.permission) },
                { id: 'allowed', header: t('assisted.col.allowed'), cell: (s) => <UiBadge tone={s.allowed ? UiTone.Success : UiTone.Neutral}>{t(s.allowed ? 'assisted.allowed' : 'assisted.notAllowed')}</UiBadge> },
              ]}
            />
          </UiSection>
          <div className="u-cluster">
            <UiButton variant={UiButtonVariant.Secondary} icon={IconName.XCircle} onClick={end}>{t('assisted.end')}</UiButton>
          </div>
        </>
      )}
    </Page>
  );
}
