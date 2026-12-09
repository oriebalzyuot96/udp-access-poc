import { useMemo } from 'react';
import { useDecide } from '../../../core/authz/hooks/access.hooks';
import { DecideMode } from '../../../core/authz/enums/decide-mode.enum';
import { REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { Portal } from '../../../core/data/enums/portal.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page } from '../../layout/components/Page';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiCard, UiCardElement, UiEmptyState, UiIcon, UiInlineAlert, UiKeyValue, UiSection, UiTag, UiTone } from '../../../shared/ui';
import { SignInChannel } from '../../sign-in/enums/sign-in-channel.enum';
import { signInMemory } from '../../sign-in/services/sign-in-memory.service';
import { CustomerStanding } from '../enums/customer-standing.enum';
import { useLinkedEstablishments } from '../hooks/use-linked-establishments.hook';
import { customerStatus } from '../utils/customer-status.util';
import { PortalServices } from './PortalServices';
import { PublicAccessSummary } from './PublicAccessSummary';
import '../styles/portal.scss';

/** The customer portal: act for yourself or a delegated establishment and see only what you own. */
export function PortalPage() {
  const { t, local } = useI18n();
  const { person, actingFor } = useSession();
  const { data, sel } = useAccessStore();
  const decideFor = useDecide();

  const linked = useLinkedEstablishments(person);
  const status = customerStatus(person);
  const visible = useMemo(() => {
    if (!person) return [];
    return data.records
      .filter((r) => sel.findResource(r.resource)?.owned)
      .map((record) => ({ record, decision: decideFor({ person, permissionKey: `${record.resource}:read`, record, portal: Portal.Public, actingFor, staleInputs: false, mode: DecideMode.Service }) }))
      .filter((x) => x.decision.allowed);
  }, [person, data.records, sel, decideFor, actingFor]);

  if (!person) return null;
  const establishment = actingFor ? sel.findEstablishment(actingFor) : undefined;
  const current = linked.find((l) => l.establishment.id === actingFor);
  const actingRole = current ? local(current.delegation.capacity) : '';

  return (
    <Page
      title={t('portal.title', { name: local(person.name) })}
      lead={t('portal.lead')}
      source="SRS-SS-AUTHZ 5.4 · steps 3, 6, 9"
      help={status ? <PublicAccessSummary person={person} status={status} inDrawer /> : undefined}
    >
      <div className="portal-hero">
        <p className="portal-hero__label">{t('portal.actingAs')}</p>
        <p className="portal-hero__value">{establishment ? local(establishment.name) : t('portal.self')}</p>
      </div>

      {signInMemory.sessionOf(person.id)?.channel === SignInChannel.Tamm && <UiInlineAlert icon={IconName.Link}>{t('portal.fromTamm')}</UiInlineAlert>}

      {status?.standing === CustomerStanding.Verified && linked.length > 0 && (
        <div className="portal-acting">
          <p className="portal-acting__text">{establishment ? t('portal.actingRole', { role: actingRole }) : t('portal.actingSelf', { count: String(linked.length) })}</p>
          <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Building} to={RoutePath.ChooseEstablishment}>{t('portal.changeContext')}</UiButton>
        </div>
      )}
      {actingFor && !linked.some((l) => l.establishment.id === actingFor) && (
        <UiInlineAlert tone={UiTone.Warning}>{t('portal.delegationEnded')}</UiInlineAlert>
      )}

      {status?.standing === CustomerStanding.Local && (
        <UiInlineAlert tone={UiTone.Warning} icon={IconName.Lock}>
          <p><strong>{t('portal.local.title', { app: status.app ?? '' })}</strong> {t('portal.local.text', { app: status.app ?? '' })}</p>
          <div className="portal-acting__link">
            <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Link} to={RoutePath.LinkUaePass}>{t('upgrade.link.button')}</UiButton>
          </div>
        </UiInlineAlert>
      )}
      {status?.standing === CustomerStanding.LocalLinked && <UiInlineAlert icon={IconName.Link}>{t('portal.localLinked.text', { app: status.app ?? '' })}</UiInlineAlert>}
      {status?.standing === CustomerStanding.Basic && <UiInlineAlert icon={IconName.Info}>{t('portal.basic.text')}</UiInlineAlert>}


      {status && <PortalServices status={status} establishments={linked.length} />}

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
