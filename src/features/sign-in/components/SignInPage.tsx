import { UaePassButton } from './UaePassButton';
import { useNavigate } from 'react-router';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { AREA_HOME } from '../../../core/routes/constants/routes.constants';
import { RouteArea } from '../../../core/routes/enums/route-area.enum';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiButton, UiButtonVariant, UiIcon, UiSection } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { PageWidth } from '../../layout/enums/page-width.enum';
import { PERSONA_GROUPS } from '../constants/sign-in-page.constants';
import '../styles/sign-in.scss';
import { PersonaCard } from './PersonaCard';

/** The way in: walk the real customer sign-in, or jump straight in as a test persona. */
export function SignInPage() {
  const { t } = useI18n();
  const { signIn } = useSession();
  const { data, dispatch } = useAccessStore();
  const navigate = useNavigate();

  const go = (person: Person): void => {
    signIn(person.id);
    dispatch({ type: StoreAction.Audit, event: { at: nowIso(), kind: AuditKind.SignIn, actorId: person.id, subject: person.provider, detail: person.assurance } });
    navigate(AREA_HOME[person.population === UserPopulation.Customer ? RouteArea.Portal : RouteArea.Admin]);
  };

  return (
    <Page title={t('signIn.title')} lead={t('signIn.lead')} source="SRS-SS-IAMAUTH 1.2" width={PageWidth.Wide}>
      <section className="sign-in-hero" aria-labelledby="sign-in-hero-title">
        <div className="sign-in-hero__text">
          <span className="sign-in-hero__eyebrow"><UiIcon name={IconName.Play} /> {t('signIn.hero.eyebrow')}</span>
          <h2 id="sign-in-hero-title" className="sign-in-hero__title">{t('signIn.hero.title')}</h2>
          <p className="sign-in-hero__lead">{t('signIn.hero.lead')}</p>
          <div className="sign-in-hero__actions">
            <UaePassButton to={RoutePath.CustomerSignIn} />
            <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Key} to={RoutePath.LocalAccount}>{t('signIn.hero.legacy')}</UiButton>
          </div>
        </div>
        <ol className="sign-in-hero__steps" aria-label={t('signIn.hero.stepsLabel')}>
          <li><span>1</span>{t('signIn.hero.step1')}</li>
          <li><span>2</span>{t('signIn.hero.step2')}</li>
          <li><span>3</span>{t('signIn.hero.step3')}</li>
          <li><span>4</span>{t('signIn.hero.step4')}</li>
        </ol>
      </section>

      {PERSONA_GROUPS.map((group) => {
        const people = data.people.filter((p) => p.provider === group.provider);
        if (people.length === 0) return null;
        return (
          <UiSection key={group.provider} title={t(group.title)} icon={group.icon} lead={t(group.lead)} collapsible toggleLabel={(open) => t(open ? 'common.hide' : 'common.show')}>
            <ul className="persona-grid">
              {people.map((person) => <PersonaCard key={person.id} person={person} onSignIn={go} />)}
            </ul>
          </UiSection>
        );
      })}
    </Page>
  );
}
