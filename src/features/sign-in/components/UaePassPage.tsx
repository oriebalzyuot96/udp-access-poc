import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { prefersReducedMotion } from '../../../core/appearance/services/view-transition.service';
import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { useHttp } from '../../../core/http/providers/HttpProvider';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { maskEmiratesId, IconName, UiButton, UiButtonVariant } from '../../../shared/ui';
import { APPROVAL_SECONDS, PHONE_DONE_MS, RETURN_STEP_MS } from '../constants/sign-in-flow.constants';
import { PhoneScreen } from '../enums/phone-screen.enum';
import { ReturnStepState } from '../enums/return-step-state.enum';
import { SignInError } from '../enums/sign-in-error.enum';
import { UaePassStep } from '../enums/uae-pass-step.enum';
import { useCompleteSignIn } from '../hooks/use-complete-sign-in.hook';
import { useCountdown } from '../hooks/use-countdown.hook';
import { useUaePassAccounts } from '../hooks/use-uae-pass-accounts.hook';
import type { ClassifyResult } from '../interfaces/classify-result.interface';
import type { ReturnStep } from '../interfaces/return-step.interface';
import type { UaePassAccount } from '../interfaces/uae-pass-account.interface';
import { findUaePassAccount } from '../utils/find-uae-pass-account.util';
import { newNumberChallenge } from '../utils/number-challenge.util';
import { wait } from '../utils/wait.util';
import { ReturnSteps } from './ReturnSteps';
import { TestAccounts } from './TestAccounts';
import { UaePassFrame } from './UaePassFrame';
import { UaePassIdentifyForm } from './UaePassIdentifyForm';
import { UaePassPhone } from './UaePassPhone';

const CANCELLED = `${RoutePath.CustomerSignIn}?error=${SignInError.Cancelled}`;
const TIMED_OUT = `${RoutePath.CustomerSignIn}?error=${SignInError.Timeout}`;
const WRONG_NUMBER = `${RoutePath.CustomerSignIn}?error=${SignInError.WrongNumber}`;

/**
 * A simulated identity provider page (UAE PASS, SRS-SS-IAMAUTH 5.3): the person types an Emirates ID,
 * email or phone, taps on the phone app the number this page shows (number matching), and agrees to share data. Back at ADAFSA the real mock API
 * classifies the customer, then the session opens. No password is ever asked for.
 */
export function UaePassPage() {
  const { t, local } = useI18n();
  const { client } = useHttp();
  const { data } = useAccessStore();
  const navigate = useNavigate();
  const complete = useCompleteSignIn();
  const accounts = useUaePassAccounts();

  const [step, setStep] = useState(UaePassStep.Identify);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState<UaePassAccount | null>(null);
  const [screen, setScreen] = useState(PhoneScreen.Request);
  const [steps, setSteps] = useState<ReturnStep[]>([]);
  const [challenge, setChallenge] = useState(newNumberChallenge);

  const cancel = useCallback(() => navigate(CANCELLED), [navigate]);
  const timeOut = useCallback(() => navigate(TIMED_OUT), [navigate]);
  const { left, restart: restartCountdown } = useCountdown(APPROVAL_SECONDS, step === UaePassStep.Approve && screen === PhoneScreen.Request, timeOut);

  // Send again: a new number and a fresh countdown.
  const restart = (): void => {
    setChallenge(newNumberChallenge());
    restartCountdown();
  };

  // The phone: the right number goes on to the consent screen; a wrong one refuses the request.
  const pickNumber = async (choice: number): Promise<void> => {
    if (choice === challenge.code) return setScreen(PhoneScreen.Consent);
    setScreen(PhoneScreen.Wrong);
    await wait(PHONE_DONE_MS * 2, prefersReducedMotion());
    navigate(WRONG_NUMBER);
  };

  const person = useMemo(() => (account ? data.people.find((p) => p.id === account.personId) : undefined), [account, data.people]);

  const identify = (event: FormEvent): void => {
    event.preventDefault();
    if (!typed.trim()) return setError(t('uaePass.identify.required'));
    const found = findUaePassAccount(accounts, typed);
    if (!found) return setError(t('uaePass.identify.notFound'));
    setError(null);
    setAccount(found);
    setChallenge(newNumberChallenge());
    setScreen(PhoneScreen.Request);
    setStep(UaePassStep.Approve);
  };

  const allow = async (): Promise<void> => {
    setScreen(PhoneScreen.Done);
    await wait(PHONE_DONE_MS, prefersReducedMotion());
    setStep(UaePassStep.Return);
  };

  // Back at ADAFSA: each step is shown as it happens; the classification is a real call to the mock API.
  useEffect(() => {
    if (step !== UaePassStep.Return || !account) return undefined;
    let stopped = false;
    const reduced = prefersReducedMotion();
    const hasIdn = account.emiratesId !== null && account.userType !== 'SOP1';
    const plan: ReturnStep[] = [
      { id: 'code', label: t('uaePass.return.code'), detail: 'GET /callback?code=…&state=… · state ✓', state: ReturnStepState.Waiting },
      { id: 'token', label: t('uaePass.return.token'), detail: `userType=${account.userType} · ${account.emiratesId ? `idn=${maskEmiratesId(account.emiratesId)}` : `uuid=${account.unifiedNumber ?? '—'}`}`, state: ReturnStepState.Waiting },
      { id: 'icp', label: t('uaePass.return.icp'), detail: hasIdn ? `ICP → nationality=${account.nationality}` : undefined, state: ReturnStepState.Waiting },
      { id: 'classify', label: t('uaePass.return.classify'), state: ReturnStepState.Waiting },
      { id: 'record', label: t(account.firstSignIn ? 'uaePass.return.recordNew' : 'uaePass.return.record'), detail: person?.udpCid ? `udp_cid=${person.udpCid}` : undefined, state: ReturnStepState.Waiting },
      { id: 'session', label: t('uaePass.return.session'), state: ReturnStepState.Waiting },
    ];
    setSteps(plan);
    const mark = (id: string, state: ReturnStepState, detail?: string) =>
      setSteps((list) => list.map((s) => (s.id === id ? { ...s, state, detail: detail ?? s.detail } : s)));

    void (async () => {
      for (const s of plan) {
        if (stopped) return;
        if (s.id === 'icp' && !hasIdn) {
          mark(s.id, ReturnStepState.Skipped, account.userType === 'SOP1' ? 'SOP1 → no ICP check' : 'no Emirates ID → no ICP check');
          continue;
        }
        mark(s.id, ReturnStepState.Running);
        await wait(RETURN_STEP_MS, reduced);
        if (s.id === 'classify') {
          try {
            const response = await client.post<ClassifyResult>(
              '/api/identity/classify',
              { idp: 'uaepass', userType: account.userType, idn: account.emiratesId ?? '', nationality: account.nationality, uuid: account.unifiedNumber ?? '' },
              { anonymous: true, silent: true },
            );
            mark(s.id, ReturnStepState.Done, `customer_type=${response.body.customer_type}${response.body.can_submit ? '' : ' · can_submit=false'}`);
          } catch {
            mark(s.id, ReturnStepState.Done, 'classification unavailable → retried at next sign-in');
          }
          continue;
        }
        mark(s.id, ReturnStepState.Done);
      }
      await wait(RETURN_STEP_MS, reduced);
      if (!stopped) complete(account.personId, `uae-pass ${account.userType}`, { via: IdentityProvider.UaePass, loa: account.userType });
    })();
    return () => {
      stopped = true;
    };
    // The run starts once when the step becomes Return.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <UaePassFrame title={t('uaePass.login.title')} backTo={RoutePath.CustomerSignIn}>
      {step === UaePassStep.Identify && <UaePassIdentifyForm value={typed} onChange={setTyped} error={error} onSubmit={identify} />}

      {step === UaePassStep.Approve && account && (
        <div className="uae__step">
          <h1 className="uae__title">{t('uaePass.approve.title')}</h1>
          <p className="uae__lead">{t('uaePass.approve.lead', { phone: `+${account.mobile.slice(0, 3)} ••• ${account.mobile.slice(-4)}` })}</p>
          <div className="uae__match" aria-live="polite">
            <span className="uae__match-label">{t('uaePass.approve.match')}</span>
            <span className="uae__match-code" dir="ltr">{challenge.code}</span>
          </div>
          <UaePassPhone
            personName={person ? local(person.name) : ''}
            screen={screen}
            seconds={left}
            choices={challenge.choices}
            onPick={(n) => void pickNumber(n)}
            onAllow={() => void allow()}
            onDecline={cancel}
          />
          <div className="uae__row">
            <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Rotate} disabled={screen !== PhoneScreen.Request} onClick={restart}>{t('uaePass.approve.resend')}</UiButton>
            <UiButton variant={UiButtonVariant.Ghost} onClick={cancel}>{t('common.cancel')}</UiButton>
          </div>
        </div>
      )}

      {step === UaePassStep.Return && account && (
        <div className="uae__step">
          <h1 className="uae__title">{t('uaePass.return.title')}</h1>
          <p className="uae__lead">{t('uaePass.return.lead', { name: person ? local(person.name) : '' })}</p>
          <ReturnSteps label={t('uaePass.return.title')} steps={steps} />
        </div>
      )}

      {step === UaePassStep.Identify && (
        <div className="uae__tests">
          <TestAccounts
            title={t('flow.testAccounts')}
            lead={t('uaePass.test.lead')}
            accounts={accounts.map((a) => {
              const who = data.people.find((p) => p.id === a.personId);
              return {
                id: a.id,
                title: `${who ? local(who.name) : a.id} · ${local(a.label)}`,
                detail: a.emiratesId ?? a.email,
                avatar: who?.avatar,
                onPick: () => {
                  setTyped(a.emiratesId ?? a.email);
                  setError(null);
                },
              };
            })}
          />
        </div>
      )}
    </UaePassFrame>
  );
}
