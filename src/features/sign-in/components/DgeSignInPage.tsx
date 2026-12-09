import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { prefersReducedMotion } from '../../../core/appearance/services/view-transition.service';
import { Assurance } from '../../../core/data/enums/assurance.enum';
import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiAvatar, UiAvatarSize, UiButton, UiButtonType, UiButtonVariant, UiIcon, UiInlineAlert, UiInput, UiItemButton, UiTone } from '../../../shared/ui';
import { APPROVAL_SECONDS, PHONE_DONE_MS } from '../constants/sign-in-flow.constants';
import { DgeStep } from '../enums/dge-step.enum';
import { FlowLook } from '../enums/flow-look.enum';
import { PhoneScreen } from '../enums/phone-screen.enum';
import { useCompleteSignIn } from '../hooks/use-complete-sign-in.hook';
import { useCountdown } from '../hooks/use-countdown.hook';
import type { StaffAccount } from '../interfaces/staff-account.interface';
import { findStaff } from '../utils/find-staff.util';
import { newNumberChallenge } from '../utils/number-challenge.util';
import { staffUpn } from '../utils/staff-upn.util';
import { wait } from '../utils/wait.util';
import { FlowFrame } from './FlowFrame';
import { TestAccounts } from './TestAccounts';
import { UaePassPhone } from './UaePassPhone';
import '../styles/uae-pass.scss';
import '../styles/dge.scss';

/**
 * A simulation of the DGE (Microsoft Entra ID) sign-in, for the demo only: in production staff are sent
 * straight to the government sign-in and UDP shows no sign-in screen of its own. Work e-mail, then MFA by
 * number matching in the authenticator app (the same phone drawing as UAE PASS), then the UDP session.
 */
export function DgeSignInPage() {
  const { t, local } = useI18n();
  const { data } = useAccessStore();
  const complete = useCompleteSignIn();

  const accounts = useMemo<StaffAccount[]>(
    () => data.people.filter((p) => p.provider === IdentityProvider.DgeEntraId).map((person) => ({ person, upn: staffUpn(person) })),
    [data.people],
  );

  const [step, setStep] = useState(DgeStep.Account);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [choices, setChoices] = useState<StaffAccount[]>([]);
  const [account, setAccount] = useState<StaffAccount | null>(null);
  const [screen, setScreen] = useState(PhoneScreen.Request);
  const [challenge, setChallenge] = useState(newNumberChallenge);

  // Back to the first step with a plain message (denied, wrong number, timed out).
  const startAgain = useCallback((message: string) => {
    setStep(DgeStep.Account);
    setAccount(null);
    setNotice(message);
  }, []);
  const timeOut = useCallback(() => startAgain(t('dge.error.timeout')), [startAgain, t]);
  const { left, restart: restartCountdown } = useCountdown(APPROVAL_SECONDS, step === DgeStep.Approve && screen === PhoneScreen.Request, timeOut);

  const choose = (found: StaffAccount): void => {
    setAccount(found);
    setTyped(found.upn);
    setChoices([]);
    setError(null);
    setNotice(null);
    setChallenge(newNumberChallenge());
    setScreen(PhoneScreen.Request);
    setStep(DgeStep.Approve);
  };

  const next = (event: FormEvent): void => {
    event.preventDefault();
    if (!typed.trim()) return setError(t('dge.error.required'));
    const found = findStaff(accounts, typed);
    if (found.length === 0) return setError(t('dge.error.notFound'));
    if (found.length > 1) {
      setError(null);
      return setChoices(found);
    }
    choose(found[0]!);
  };

  const pickNumber = async (choice: number): Promise<void> => {
    if (!account) return;
    if (choice !== challenge.code) {
      setScreen(PhoneScreen.Wrong);
      await wait(PHONE_DONE_MS * 2, prefersReducedMotion());
      return startAgain(t('dge.error.wrongNumber'));
    }
    setScreen(PhoneScreen.Done);
    await wait(PHONE_DONE_MS, prefersReducedMotion());
    setStep(DgeStep.Done);
    await wait(PHONE_DONE_MS, prefersReducedMotion());
    complete(account.person.id, 'dge-entra-id + MFA (number matching), simulated', { via: IdentityProvider.DgeEntraId, loa: Assurance.Mfa });
  };

  const resend = (): void => {
    setChallenge(newNumberChallenge());
    restartCountdown();
  };

  return (
    <FlowFrame help={<p>{t('help.flow.dge')}</p>} look={FlowLook.Provider} title={t('dge.title')} back={{ to: RoutePath.SignIn, label: t('flow.backToPersonas') }}>
      <div className="dge-page">
        <UiInlineAlert tone={UiTone.Warning} icon={IconName.Flask}>
          <strong>{t('dge.banner.title')}</strong> {t('dge.banner.text')}
        </UiInlineAlert>

        <div className="flow-door flow-door--form">
          <section className="dge-card" aria-labelledby="dge-title">
            <p className="dge-card__brand"><UiIcon name={IconName.Building} /> {t('dge.brand')}</p>

            {step === DgeStep.Account && (
              <form className="dge-card__form" onSubmit={next} noValidate>
                <h1 id="dge-title" className="dge-card__title">{t('dge.account.title')}</h1>
                {notice && <UiInlineAlert tone={UiTone.Warning} live>{notice}</UiInlineAlert>}
                <UiInput
                  label={t('dge.account.label')} placeholder={t('ph.workEmail')}
                  hint={t('dge.account.hint')}
                  dir="ltr"
                  autoComplete="username"
                  inputMode="email"
                  value={typed}
                  onChange={(v) => { setTyped(v); setChoices([]); }}
                  error={error}
                  autoFocus
                />
                {choices.length > 1 && (
                  <div className="dge-card__choices" role="group" aria-label={t('dge.account.several')}>
                    <p className="dge-card__text">{t('dge.account.several')}</p>
                    {choices.map((c) => (
                      <UiItemButton key={c.person.id} className="dge-card__choice" onClick={() => choose(c)}>
                        <UiAvatar name={local(c.person.name)} src={c.person.avatar} size={UiAvatarSize.Sm} />
                        <span className="dge-card__choice-text">
                          <span>{local(c.person.name)}</span>
                          <span className="dge-card__muted" dir="ltr">{c.upn}</span>
                        </span>
                      </UiItemButton>
                    ))}
                  </div>
                )}
                <p className="dge-card__muted">{t('dge.account.help')}</p>
                <div className="dge-card__actions">
                  <UiButton variant={UiButtonVariant.Secondary} to={RoutePath.SignIn}>{t('dge.account.back')}</UiButton>
                  <UiButton type={UiButtonType.Submit}>{t('dge.account.next')}</UiButton>
                </div>
              </form>
            )}

            {step === DgeStep.Approve && account && (
              <div className="dge-card__form">
                <UiItemButton className="dge-card__who" onClick={() => startAgain('')}>
                  <UiIcon name={IconName.ArrowStart} />
                  <span dir="ltr">{account.upn}</span>
                </UiItemButton>
                <h1 id="dge-title" className="dge-card__title">{t('dge.approve.title')}</h1>
                <p className="dge-card__text">{t('dge.approve.lead')}</p>
                <div className="uae__match dge-card__match" aria-live="polite">
                  <span className="uae__match-label">{t('dge.approve.match')}</span>
                  <span className="uae__match-code" dir="ltr">{challenge.code}</span>
                </div>
                <UaePassPhone
                  personName={local(account.person.name)}
                  screen={screen}
                  seconds={left}
                  choices={challenge.choices}
                  onPick={(n) => void pickNumber(n)}
                  onAllow={() => undefined}
                  onDecline={() => startAgain(t('dge.error.denied'))}
                  texts={{
                    label: t('dge.phone.label'),
                    app: t('dge.phone.app'),
                    icon: IconName.Shield,
                    request: t('dge.phone.request'),
                    requestTitle: t('dge.phone.requestTitle'),
                    requestText: t('dge.phone.requestText', { upn: account.upn }),
                  }}
                />
                <div className="dge-card__actions">
                  <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Rotate} disabled={screen !== PhoneScreen.Request} onClick={resend}>{t('dge.approve.resend')}</UiButton>
                  <UiButton variant={UiButtonVariant.Ghost} onClick={() => startAgain(t('dge.error.denied'))}>{t('common.cancel')}</UiButton>
                </div>
              </div>
            )}

            {step === DgeStep.Done && account && (
              <div className="flow-card__moved">
                <span className="flow-card__success" aria-hidden="true"><UiIcon name={IconName.CheckCircle} /></span>
                <h1 id="dge-title" className="dge-card__title">{t('dge.done.title')}</h1>
                <p className="dge-card__text">{t('dge.done.text', { name: local(account.person.name) })}</p>
              </div>
            )}
          </section>

          {step === DgeStep.Account && (
            <TestAccounts
              title={t('flow.testAccounts')}
              lead={t('dge.test.lead')}
              accounts={accounts.map((a) => ({
                id: a.person.id,
                title: `${local(a.person.name)} · ${local(a.person.title)}`,
                detail: a.upn,
                avatar: a.person.avatar,
                onPick: () => {
                  setTyped(a.upn);
                  setChoices([]);
                  setError(null);
                },
              }))}
            />
          )}
        </div>
      </div>
    </FlowFrame>
  );
}
