import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page } from '../../layout/components/Page';
import { IconName, UiButton, UiButtonVariant, UiInlineAlert, UiSection, UiTone } from '../../../shared/ui';
import { SignInChannel } from '../../sign-in/enums/sign-in-channel.enum';
import { signInMemory } from '../../sign-in/services/sign-in-memory.service';
import { CustomerStanding } from '../enums/customer-standing.enum';
import { useLinkedEstablishments } from '../hooks/use-linked-establishments.hook';
import { customerStatus } from '../utils/customer-status.util';
import { useVisibleRecords } from '../hooks/use-visible-records.hook';
import { LocalAccountRefusal } from './LocalAccountRefusal';
import { PortalRecords } from './PortalRecords';
import { PortalServices } from './PortalServices';
import { PublicAccessSummary } from './PublicAccessSummary';
import '../styles/portal.scss';

/** The customer portal: act for yourself or a delegated establishment and see only what you own. */
export function PortalPage() {
  const { t, local } = useI18n();
  const { person, actingFor } = useSession();
  const { sel } = useAccessStore();

  const linked = useLinkedEstablishments(person);
  const status = customerStatus(person);
  const visible = useVisibleRecords(person, actingFor);

  if (!person) return null;
  // UC-14 / FR-LOC-06: a local account signed in with its password reaches only its own application.
  if (status && (status.standing === CustomerStanding.Local || status.standing === CustomerStanding.LocalLinked)) {
    return (
      <Page title={t('localApp.refused.pageTitle')} lead={t('localApp.refused.lead')} source="UC-14 · FR-LOC-06 · AC-UM-32">
        <LocalAccountRefusal status={status} />
      </Page>
    );
  }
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

      {status?.standing === CustomerStanding.Basic && <UiInlineAlert icon={IconName.Info}>{t('portal.basic.text')}</UiInlineAlert>}


      {status && <PortalServices status={status} establishments={linked.length} />}

      <UiSection title={t('portal.records')} icon={IconName.Layers} lead={t('portal.recordsLead')}>
        <PortalRecords items={visible} />
      </UiSection>
    </Page>
  );
}
