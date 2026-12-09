import { AidKind } from '../../layout/enums/aid-kind.enum';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiAvatar, UiAvatarSize, UiConfirmDialog, UiInlineAlert, UiKeyValue, UiSection } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { PageWidth } from '../../layout/enums/page-width.enum';
import { assuranceKey } from '../../../core/data/utils/assurance-label.util';
import { PERSONA_GROUPS, PROVIDER_LABEL } from '../constants/sign-in-page.constants';
import { useHomeAfterSignIn } from '../hooks/use-home-after-sign-in.hook';
import { signInMemory } from '../services/sign-in-memory.service';
import '../styles/sign-in.scss';
import { PersonaCard } from './PersonaCard';

/**
 * Test only. In production staff arrive through DGE single sign-on and see no sign-in screen (FRS UC-01); here the
 * reviewer picks the staff persona to work as. Public users have their own portal in a separate project.
 */
export function SignInPage() {
  const { t, local } = useI18n();
  const { signIn } = useSession();
  const { data, dispatch } = useAccessStore();
  const navigate = useNavigate();
  const homeOf = useHomeAfterSignIn();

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
    <Page aid={AidKind.TestOnly} title={t('signIn.title')} lead={t('signIn.lead')} source="SRS-SS-IAMAUTH 1.2" width={PageWidth.Wide}>
      {/* SRS-SS-IAMAUTH 1.2 · FRS UC-01: staff come in through DGE single sign-on; UDP shows them no sign-in screen. */}
      <UiInlineAlert icon={IconName.Shield}>{t('signIn.kind.internalNote')}</UiInlineAlert>

      {PERSONA_GROUPS.filter((group) => group.provider === IdentityProvider.DgeEntraId).map((group) => {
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
