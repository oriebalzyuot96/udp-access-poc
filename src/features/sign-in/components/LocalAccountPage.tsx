import { useState, type FormEvent } from 'react';
import { HttpError } from '../../../core/http/services/http-error';
import { useHttp } from '../../../core/http/providers/HttpProvider';
import { LEGACY_ACCOUNTS, RESET_OTP } from '../../../core/http/constants/mock-directory.constants';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiButton, UiButtonType, UiButtonVariant, UiIcon, UiInlineAlert, UiInput, UiInputType, UiPasswordField, UiTone } from '../../../shared/ui';
import { AccountStep } from '../enums/account-step.enum';
import { FlowLook } from '../enums/flow-look.enum';
import { useCompleteSignIn } from '../hooks/use-complete-sign-in.hook';
import type { LegacySignInResult } from '../interfaces/legacy-sign-in-result.interface';
import { FlowFrame } from './FlowFrame';
import { TestAccounts } from './TestAccounts';
import { UaePassButton } from './UaePassButton';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Email and password, only for people who already had an account in one of the four legacy public
 * applications (SRS-SS-IAMAUTH 5.14). The first sign-in moves the password to External ID; an account
 * with no usable password is reset with a one-time code. New users are sent to UAE PASS instead.
 */
export function LocalAccountPage() {
  const { t, local } = useI18n();
  const { client } = useHttp();
  const { data } = useAccessStore();
  const complete = useCompleteSignIn();

  const [step, setStep] = useState(AccountStep.SignIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'email' | 'password' | 'code' | 'newPassword' | 'form', string>>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<LegacySignInResult | null>(null);
  const reveal = { show: t('account.showPassword'), hide: t('account.hidePassword') };

  const done = (r: LegacySignInResult): void => {
    if (r.first_time) {
      setResult(r);
      setStep(AccountStep.Moved);
    } else complete(r.person_id, 'local-account');
  };

  const signIn = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL.test(email.trim())) next.email = t('account.error.email');
    if (!password) next.password = t('account.error.password');
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const response = await client.post<LegacySignInResult>('/api/legacy/sign-in', { email, password }, { anonymous: true, silent: true });
      done(response.body);
    } catch (e) {
      const error = HttpError.from(e);
      if (error.code === 'reset_required') {
        setStep(AccountStep.Reset);
        setErrors({});
      } else if (error.status === 0) setErrors({ form: t('account.error.offline') });
      else setErrors({ form: t('account.error.wrong') });
    } finally {
      setBusy(false);
    }
  };

  const reset = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await client.post<LegacySignInResult>('/api/legacy/reset', { email, code, password: newPassword }, { anonymous: true, silent: true });
      done(response.body);
    } catch (e) {
      const error = HttpError.from(e);
      if (error.code === 'invalid_code') setErrors({ code: t('account.error.code') });
      else if (error.code === 'weak_password') setErrors({ newPassword: t('account.error.weak') });
      else setErrors({ form: t('account.error.offline') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <FlowFrame look={FlowLook.Adafsa} title={t('account.title')} back={{ to: RoutePath.CustomerSignIn, label: t('account.back') }}>
      <div className="flow-door flow-door--form">
        <section className="flow-card flow-card--hero" aria-labelledby="account-title">
          <img className="flow-card__logo" src={`${import.meta.env.BASE_URL}brand/adafsa-logo.png`} alt={t('app.org')} />

          {step === AccountStep.SignIn && (
            <form className="flow-card__form" onSubmit={(e) => void signIn(e)} noValidate>
              <div className="flow-card__head">
                <h1 id="account-title" className="flow-card__title">{t('account.title')}</h1>
                <p className="flow-card__lead">{t('account.lead')}</p>
              </div>
              {errors.form && <UiInlineAlert tone={UiTone.Danger} live>{errors.form}</UiInlineAlert>}
              <UiInput label={t('account.email')} type={UiInputType.Email} inputMode="email" autoComplete="username" dir="ltr" value={email} onChange={setEmail} error={errors.email} autoFocus />
              <UiPasswordField label={t('account.password')} autoComplete="current-password" value={password} onChange={setPassword} error={errors.password} revealLabel={reveal} capsLockLabel={t('account.capsLock')} />
              <UiButton fullWidth type={UiButtonType.Submit} disabled={busy}>{busy ? t('account.checking') : t('account.submit')}</UiButton>
              <UiInlineAlert>{t('account.newUser')}</UiInlineAlert>
              <UaePassButton to={RoutePath.UaePass} />
            </form>
          )}

          {step === AccountStep.Reset && (
            <form className="flow-card__form" onSubmit={(e) => void reset(e)} noValidate>
              <div className="flow-card__head">
                <h1 id="account-title" className="flow-card__title">{t('account.reset.title')}</h1>
                <p className="flow-card__lead">{t('account.reset.lead', { email })}</p>
              </div>
              {errors.form && <UiInlineAlert tone={UiTone.Danger} live>{errors.form}</UiInlineAlert>}
              <UiInput label={t('account.reset.code')} hint={t('account.reset.codeHint', { code: RESET_OTP })} inputMode="numeric" autoComplete="one-time-code" dir="ltr" maxLength={6} value={code} onChange={setCode} error={errors.code} autoFocus />
              <UiPasswordField label={t('account.reset.newPassword')} hint={t('account.reset.passwordHint')} autoComplete="new-password" value={newPassword} onChange={setNewPassword} error={errors.newPassword} revealLabel={reveal} capsLockLabel={t('account.capsLock')} />
              <UiButton fullWidth type={UiButtonType.Submit} disabled={busy}>{t('account.reset.submit')}</UiButton>
              <UiButton fullWidth variant={UiButtonVariant.Ghost} onClick={() => setStep(AccountStep.SignIn)}>{t('account.reset.back')}</UiButton>
            </form>
          )}

          {step === AccountStep.Moved && result && (
            <div className="flow-card__moved">
              <span className="flow-card__success" aria-hidden="true"><UiIcon name={IconName.CheckCircle} /></span>
              <h1 id="account-title" className="flow-card__title">{t('account.moved.title')}</h1>
              <p className="flow-card__lead">{t('account.moved.text', { app: result.app ?? '' })}</p>
              <code className="flow-card__code" dir="ltr">{result.note}</code>
              <UiButton fullWidth onClick={() => complete(result.person_id, 'local-account, password moved')}>{t('account.moved.continue')}</UiButton>
            </div>
          )}
        </section>

        {step === AccountStep.SignIn && (
          <TestAccounts
            title={t('flow.testAccounts')}
            lead={t('account.test.lead')}
            accounts={LEGACY_ACCOUNTS.map((a) => {
              const who = data.people.find((p) => p.id === a.personId);
              return {
                id: a.email,
                title: `${who ? local(who.name) : a.email} · ${a.app}`,
                detail: a.password ? `${a.email} · ${a.password}` : `${a.email} · ${t('account.test.reset')}`,
                avatar: who?.avatar,
                onPick: () => {
                  setEmail(a.email);
                  setPassword(a.password ?? 'anything');
                  setErrors({});
                },
              };
            })}
          />
        )}
      </div>
    </FlowFrame>
  );
}
