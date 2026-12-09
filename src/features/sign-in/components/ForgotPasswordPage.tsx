import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { HttpError } from '../../../core/http/services/http-error';
import { useHttp } from '../../../core/http/providers/HttpProvider';
import { MIN_PASSWORD_LENGTH } from '../../../core/http/constants/mock-directory.constants';
import type { OtpChannel } from '../../../core/http/enums/otp-channel.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { cx, IconName, UiButton, UiButtonType, UiButtonVariant, UiIcon, UiInlineAlert, UiInput, UiPasswordField, UiTone, useToast } from '../../../shared/ui';
import { FlowLook } from '../enums/flow-look.enum';
import { ForgotStep } from '../enums/forgot-step.enum';
import type { OtpChannelOption } from '../interfaces/otp-channel-option.interface';
import type { OtpSent } from '../interfaces/otp-sent.interface';
import type { SignInRouteState } from '../interfaces/sign-in-route-state.interface';
import { FlowFrame } from './FlowFrame';
import { OtpChannelChoice } from './OtpChannelChoice';
import { OtpCodeStep } from './OtpCodeStep';

const ORDER = [ForgotStep.Identify, ForgotStep.Channel, ForgotStep.Code, ForgotStep.Password, ForgotStep.Done];

/**
 * Self-service password reset of a local account (FR-LOC-03, FRS UC-12): identifier, then e-mail or SMS,
 * the one-time code, a new password. No administrator is involved; the new password lives in External ID.
 */
export function ForgotPasswordPage() {
  const { t } = useI18n();
  const { client } = useHttp();
  const { notify } = useToast();
  const navigate = useNavigate();
  const incoming = (useLocation().state ?? {}) as SignInRouteState;

  const [step, setStep] = useState(ForgotStep.Identify);
  const [identifier, setIdentifier] = useState(incoming.identifier ?? '');
  const [channels, setChannels] = useState<OtpChannelOption[]>([]);
  const [channel, setChannel] = useState<OtpChannel | null>(null);
  const [sent, setSent] = useState<OtpSent | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'identifier' | 'code' | 'password' | 'confirm' | 'form', string>>>({});
  const [busy, setBusy] = useState(false);
  const reveal = { show: t('account.showPassword'), hide: t('account.hidePassword') };
  const id = identifier.trim();
  const at = ORDER.indexOf(step);

  const run = async (work: () => Promise<void>, onError: (error: HttpError) => void): Promise<void> => {
    setBusy(true);
    try {
      await work();
    } catch (e) {
      const error = HttpError.from(e);
      if (error.status === 0) setErrors({ form: t('account.error.offline') });
      else onError(error);
    } finally {
      setBusy(false);
    }
  };

  const identify = (event: FormEvent): void => {
    event.preventDefault();
    if (!id) return setErrors({ identifier: t('account.error.identifier') });
    void run(
      async () => {
        const response = await client.post<{ channels: OtpChannelOption[] }>('/api/legacy/reset/start', { identifier: id }, { anonymous: true, silent: true });
        setChannels(response.body.channels);
        setChannel(response.body.channels[0]?.channel ?? null);
        setErrors({});
        setStep(ForgotStep.Channel);
      },
      () => setErrors({ identifier: t('forgot.error.notFound') }),
    );
  };

  const send = (again: boolean): void => {
    if (!channel) return;
    void run(
      async () => {
        const response = await client.post<OtpSent>('/api/legacy/otp/send', { identifier: id, channel, purpose: 'reset' }, { anonymous: true, silent: true });
        setSent(response.body);
        setErrors({});
        setStep(ForgotStep.Code);
        if (again) notify(t('account.otp.resent', { destination: response.body.destination }), UiTone.Success);
      },
      () => setErrors({ form: t('account.error.offline') }),
    );
  };

  const check = (event: FormEvent): void => {
    event.preventDefault();
    if (code.length !== 6) return setErrors({ code: t('account.error.codeFormat') });
    void run(
      async () => {
        await client.post('/api/legacy/reset/check', { identifier: id, code }, { anonymous: true, silent: true });
        setErrors({});
        setStep(ForgotStep.Password);
      },
      () => setErrors({ code: t('account.error.code') }),
    );
  };

  const save = (event: FormEvent): void => {
    event.preventDefault();
    const next: typeof errors = {};
    if (password.length < MIN_PASSWORD_LENGTH) next.password = t('account.error.weak');
    if (confirm !== password) next.confirm = t('forgot.error.confirm');
    setErrors(next);
    if (Object.keys(next).length) return;
    void run(
      async () => {
        await client.post('/api/legacy/reset', { identifier: id, code, password }, { anonymous: true, silent: true });
        setStep(ForgotStep.Done);
        notify(t('forgot.done.toast'), UiTone.Success);
      },
      (error) => setErrors(error.code === 'weak_password' ? { password: t('account.error.weak') } : { code: t('account.error.code') }),
    );
  };

  const title = {
    [ForgotStep.Identify]: t('forgot.title'),
    [ForgotStep.Channel]: t('forgot.channel.title'),
    [ForgotStep.Code]: t('forgot.code.title'),
    [ForgotStep.Password]: t('forgot.password.title'),
    [ForgotStep.Done]: t('forgot.done.title'),
  }[step];

  return (
    <FlowFrame help={<p>{t('help.flow.forgot')}</p>} look={FlowLook.Adafsa} title={t('forgot.title')} back={{ to: RoutePath.LocalAccount, label: t('forgot.back') }}>
      <div className="flow-door flow-door--form">
        <section className="flow-card flow-card--hero" aria-labelledby="forgot-title">
          <img className="flow-card__logo" src={`${import.meta.env.BASE_URL}brand/adafsa-logo.png`} alt={t('app.org')} />
          <ol className="flow-steps" aria-label={t('forgot.progress', { step: String(at + 1), count: String(ORDER.length) })}>
            {ORDER.map((s, i) => <li key={s} className={cx('flow-steps__item', i < at && 'is-done', i === at && 'is-current')} />)}
          </ol>
          <div className="flow-card__head">
            <h1 id="forgot-title" className="flow-card__title">{title}</h1>
            {step === ForgotStep.Identify && <p className="flow-card__lead">{t('forgot.lead')}</p>}
            {step === ForgotStep.Channel && <p className="flow-card__lead">{t('forgot.channel.lead')}</p>}
            {step === ForgotStep.Password && <p className="flow-card__lead">{t('forgot.password.lead')}</p>}
          </div>
          {errors.form && <UiInlineAlert tone={UiTone.Danger} live>{errors.form}</UiInlineAlert>}

          {step === ForgotStep.Identify && (
            <form className="flow-card__form" onSubmit={identify} noValidate>
              <UiInput label={t('account.identifier')} placeholder={t('ph.identifier')} hint={t('account.identifierHint')} autoComplete="username" dir="ltr" value={identifier} onChange={setIdentifier} error={errors.identifier} autoFocus />
              <UiButton fullWidth type={UiButtonType.Submit} disabled={busy}>{t('account.next')}</UiButton>
            </form>
          )}

          {step === ForgotStep.Channel && (
            <div className="flow-card__form">
              <OtpChannelChoice channels={channels} value={channel} onChange={setChannel} />
              <UiButton fullWidth icon={IconName.Send} disabled={busy || !channel} onClick={() => send(false)}>{t('account.otp.send')}</UiButton>
              <UiButton fullWidth variant={UiButtonVariant.Ghost} onClick={() => setStep(ForgotStep.Identify)}>{t('account.reset.back')}</UiButton>
            </div>
          )}

          {step === ForgotStep.Code && sent && (
            <form className="flow-card__form" onSubmit={check} noValidate>
              <OtpCodeStep
                destination={sent.destination}
                simulatedCode={sent.simulatedCode}
                value={code}
                onChange={setCode}
                error={errors.code}
                busy={busy}
                onResend={() => send(true)}
                onOtherChannel={channels.length > 1 ? () => { setCode(''); setErrors({}); setStep(ForgotStep.Channel); } : undefined}
              />
              <UiButton fullWidth type={UiButtonType.Submit} disabled={busy}>{t('account.next')}</UiButton>
            </form>
          )}

          {step === ForgotStep.Password && (
            <form className="flow-card__form" onSubmit={save} noValidate>
              <UiPasswordField label={t('account.reset.newPassword')} placeholder={t('ph.newPassword')} hint={t('account.reset.passwordHint')} autoComplete="new-password" value={password} onChange={setPassword} error={errors.password} revealLabel={reveal} capsLockLabel={t('account.capsLock')} />
              <UiPasswordField label={t('forgot.password.confirm')} placeholder={t('ph.confirmPassword')} autoComplete="new-password" value={confirm} onChange={setConfirm} error={errors.confirm} revealLabel={reveal} capsLockLabel={t('account.capsLock')} />
              <UiButton fullWidth type={UiButtonType.Submit} disabled={busy}>{t('forgot.password.save')}</UiButton>
            </form>
          )}

          {step === ForgotStep.Done && (
            <div className="flow-card__moved">
              <span className="flow-card__success" aria-hidden="true"><UiIcon name={IconName.CheckCircle} /></span>
              <p className="flow-card__lead">{t('forgot.done.text')}</p>
              <UiButton fullWidth icon={IconName.Key} onClick={() => navigate(RoutePath.LocalAccount, { state: { identifier: id } })}>{t('forgot.done.signIn')}</UiButton>
            </div>
          )}
        </section>

        <aside className="flow-card flow-guide" aria-labelledby="forgot-why">
          <h2 id="forgot-why" className="flow-guide__title">{t('forgot.why.title')}</h2>
          <p className="flow-card__lead">{t('forgot.why.text')}</p>
          <UiInlineAlert icon={IconName.Fingerprint}>{t('forgot.why.uaePass')}</UiInlineAlert>
        </aside>
      </div>
    </FlowFrame>
  );
}
