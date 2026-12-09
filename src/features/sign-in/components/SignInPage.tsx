import { UaePassButton } from './UaePassButton';
import { useState } from 'react';
import { StorageKey } from '../../../core/appearance/enums/storage-key.enum';
import { storage } from '../../../core/appearance/services/storage.service';
import { useNavigate } from 'react-router';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiAvatar, UiAvatarSize, UiButton, UiButtonVariant, UiChoiceCards, UiConfirmDialog, UiIcon, UiInlineAlert, UiKeyValue, UiSection } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { PageWidth } from '../../layout/enums/page-width.enum';
import { assuranceKey } from '../../../core/data/utils/assurance-label.util';
import { KIND_PROVIDERS, PERSONA_GROUPS, PROVIDER_LABEL } from '../constants/sign-in-page.constants';
import { UserKind } from '../enums/user-kind.enum';
import { useHomeAfterSignIn } from '../hooks/use-home-after-sign-in.hook';
import { signInMemory } from '../services/sign-in-memory.service';
import '../styles/sign-in.scss';
import { PersonaCard } from './PersonaCard';

/**
 * The way in. First the person says who they are: ADAFSA staff (internal, DGE Entra ID) or a customer or
 * partner (external, UAE PASS). Then they walk the real sign-in, or jump straight in as a test persona.
 */
export function SignInPage() {
  const { t, local } = useI18n();
  const { signIn } = useSession();
  const { data, dispatch } = useAccessStore();
  const navigate = useNavigate();
  const homeOf = useHomeAfterSignIn();
  const [kind, setKind] = useState<UserKind | null>(() => {
    const saved = storage.read<UserKind>(StorageKey.SignInKind);
    return saved === UserKind.Internal || saved === UserKind.External ? saved : null;
  });
  const choose = (next: UserKind): void => {
    setKind(next);
    storage.write(StorageKey.SignInKind, next);
  };

  // Asking first: a persona is a different person, with different power, so the choice is confirmed.
  const [pending, setPending] = useState<Person | null>(null);
  const ask = (person: Person): void => setPending(person);
  const go = (person: Person): void => {
    setPending(null);
    signIn(person.id);
    dispatch({ type: StoreAction.Audit, event: { at: nowIso(), kind: AuditKind.SignIn, actorId: person.id, subject: person.provider, detail: person.assurance } });
    signInMemory.remember(person.id, person.provider, person.assurance);
    navigate(homeOf(person));
  };

  return (
    <Page title={t('signIn.title')} lead={t('signIn.lead')} source="SRS-SS-IAMAUTH 1.2" width={PageWidth.Wide}>
      <section className="sign-in-kind" aria-labelledby="sign-in-kind-title">
        <h2 id="sign-in-kind-title" className="sign-in-kind__title">{t('signIn.kind.title')}</h2>
        <UiChoiceCards<UserKind>
          label={t('signIn.kind.title')}
          columns={2}
          value={kind}
          onChange={choose}
          options={[
            { value: UserKind.Internal, label: t('signIn.kind.internal'), hint: t('signIn.kind.internalHint'), art: <UiIcon name={IconName.Building} /> },
            { value: UserKind.External, label: t('signIn.kind.external'), hint: t('signIn.kind.externalHint'), art: <UiIcon name={IconName.Users} /> },
          ]}
        />
      </section>

      {kind === UserKind.Internal && (
        <section className="sign-in-dge" aria-labelledby="sign-in-dge-title">
          <div className="sign-in-dge__text">
            <h2 id="sign-in-dge-title" className="sign-in-dge__title">{t('signIn.dge.title')}</h2>
            <p className="sign-in-dge__lead">{t('signIn.dge.lead')}</p>
          </div>
          <UiButton icon={IconName.Building} to={RoutePath.DgeSignIn}>{t('signIn.dge.button')}</UiButton>
        </section>
      )}
      {kind === UserKind.Internal && <UiInlineAlert icon={IconName.Shield}>{t('signIn.kind.internalNote')}</UiInlineAlert>}

      {kind === UserKind.External && (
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
      )}

      {kind !== null && PERSONA_GROUPS.filter((group) => KIND_PROVIDERS[kind].includes(group.provider)).map((group) => {
        const people = data.people.filter((p) => p.provider === group.provider);
        if (people.length === 0) return null;
        return (
          <UiSection key={group.provider} title={t(group.title)} icon={group.icon} lead={t(group.lead)} collapsible toggleLabel={(open) => t(open ? 'common.hide' : 'common.show')}>
            <ul className="persona-grid">
              {people.map((person) => <PersonaCard key={person.id} person={person} onSignIn={ask} />)}
            </ul>
          </UiSection>
        );
      })}
      <UiConfirmDialog
        open={pending !== null}
        title={pending ? t('signIn.confirm.title', { name: local(pending.name) }) : ''}
        message={t('signIn.confirm.lead')}
        confirmLabel={t('signIn.confirm.yes')}
        confirmIcon={IconName.Key}
        cancelLabel={t('common.cancel')}
        onConfirm={() => pending && go(pending)}
        onCancel={() => setPending(null)}
      >
        {pending && (
          <div className="sign-in-confirm">
            <UiAvatar name={local(pending.name)} src={pending.avatar} size={UiAvatarSize.Xl} />
            <UiKeyValue
              items={[
                { id: 'role', label: t('signIn.confirm.role'), value: local(pending.title) },
                { id: 'provider', label: t('person.provider'), value: t(PROVIDER_LABEL[pending.provider]) },
                { id: 'loa', label: t('person.assurance'), value: t(assuranceKey(pending.assurance)) },
              ]}
            />
          </div>
        )}
      </UiConfirmDialog>
    </Page>
  );
}
