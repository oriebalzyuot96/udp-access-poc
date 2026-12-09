import { useMemo } from 'react';
import { useDecide } from '../../../core/authz/hooks/access.hooks';
import { DecideMode } from '../../../core/authz/enums/decide-mode.enum';
import { DELEGATION_STATUS_LABEL, REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import { Portal } from '../../../core/data/enums/portal.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page } from '../../layout/components/Page';
import { IconName, UiBadge, UiCard, UiCardElement, UiEmptyState, UiIcon, UiInlineAlert, UiKeyValue, UiSection, UiSelect, UiTag, UiTone } from '../../../shared/ui';
import '../styles/portal.scss';

const SELF = 'self';

/** The customer portal: act for yourself or a delegated establishment and see only what you own. */
export function PortalPage() {
  const { t, local } = useI18n();
  const { person, actingFor, setActingFor } = useSession();
  const { data, sel } = useAccessStore();
  const decideFor = useDecide();

  const delegations = person ? sel.delegationsOf(person.id) : [];
  const visible = useMemo(() => {
    if (!person) return [];
    return data.records
      .filter((r) => sel.findResource(r.resource)?.owned)
      .map((record) => ({ record, decision: decideFor({ person, permissionKey: `${record.resource}:read`, record, portal: Portal.Public, actingFor, staleInputs: false, mode: DecideMode.Service }) }))
      .filter((x) => x.decision.allowed);
  }, [person, data.records, sel, decideFor, actingFor]);

  if (!person) return null;
  const establishment = actingFor ? sel.findEstablishment(actingFor) : undefined;

  return (
    <Page title={t('portal.title', { name: local(person.name) })} lead={t('portal.lead')} source="SRS-SS-AUTHZ 5.4 · steps 3, 6, 9">
      <div className="portal-hero">
        <p className="portal-hero__label">{t('portal.actingAs')}</p>
        <p className="portal-hero__value">{establishment ? local(establishment.name) : t('portal.self')}</p>
      </div>

      <UiSection title={t('portal.actingFor')} icon={IconName.Building} card>
        <UiSelect
          label={t('portal.actingFor')}
          value={actingFor ?? SELF}
          onChange={(v) => setActingFor(v === SELF ? null : v)}
          options={[
            { value: SELF, label: t('portal.self') },
            ...delegations.map((d) => {
              const est = sel.findEstablishment(d.establishmentId);
              return { value: d.establishmentId, label: est ? local(est.name) : d.establishmentId, hint: t(DELEGATION_STATUS_LABEL[d.status]) };
            }),
          ]}
        />
        {delegations.some((d) => d.establishmentId === actingFor && d.status !== DelegationStatus.Active) && (
          <UiInlineAlert tone={UiTone.Warning}>{t('reason.establishment_not_delegated')}</UiInlineAlert>
        )}
      </UiSection>

      <UiSection title={t('portal.records')} icon={IconName.Layers} lead={t('portal.recordsLead')}>
        {visible.length === 0 ? (
          <UiEmptyState icon={IconName.Inbox} text={t('portal.empty')} />
        ) : (
          <ul className="portal-records">
            {visible.map(({ record, decision }) => {
              const resource = sel.findResource(record.resource);
              const masked = new Set(decision.masked.map((f) => f.name));
              return (
                <UiCard key={record.id} as={UiCardElement.Li}>
                  <div className="portal-records__head">
                    <h3 className="portal-records__title">{local(record.title)}</h3>
                    <UiTag>{record.id}</UiTag>
                  </div>
                  <UiKeyValue
                    items={[
                      { id: 'type', label: t('portal.type'), value: resource ? local(resource.name) : record.resource },
                      { id: 'region', label: t('person.region'), value: t(REGION_LABEL[record.region]) },
                      ...(resource?.fields ?? []).map((f) => ({
                        id: f.name,
                        label: local(f.label),
                        value: masked.has(f.name) ? (
                          <span className="masked"><UiIcon name={IconName.EyeOff} />{t('portal.hidden')}</span>
                        ) : (
                          <span dir="ltr">{record.fields[f.name] ?? '—'}</span>
                        ),
                      })),
                    ]}
                  />
                  {masked.size > 0 && <UiBadge tone={UiTone.Warning}>{t('portal.maskedNote')}</UiBadge>}
                </UiCard>
              );
            })}
          </ul>
        )}
      </UiSection>
    </Page>
  );
}
