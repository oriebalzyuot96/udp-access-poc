import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiButtonSize, UiButtonVariant, UiInput } from '../../../shared/ui';
import type { OtpCodeStepProps } from '../interfaces/otp-code-step-props.interface';

/** The one-time code field with "Send again" and, when offered, "Use the other channel". */
export function OtpCodeStep({ destination, simulatedCode, value, onChange, error, busy, onResend, onOtherChannel }: OtpCodeStepProps) {
  const { t } = useI18n();
  return (
    <>
      <p className="flow-card__lead">{t('account.otp.sentTo', { destination })}</p>
      <UiInput
        label={t('account.otp.code')} placeholder={t('ph.otp')}
        hint={t('account.reset.codeHint', { code: simulatedCode })}
        inputMode="numeric"
        autoComplete="one-time-code"
        dir="ltr"
        maxLength={6}
        value={value}
        onChange={(v) => onChange(v.replace(/\D/g, ''))}
        error={error}
        autoFocus
      />
      <div className="otp-links">
        <UiButton variant={UiButtonVariant.Ghost} size={UiButtonSize.Sm} icon={IconName.Rotate} disabled={busy} onClick={onResend}>{t('account.otp.resend')}</UiButton>
        {onOtherChannel && <UiButton variant={UiButtonVariant.Ghost} size={UiButtonSize.Sm} icon={IconName.Send} disabled={busy} onClick={onOtherChannel}>{t('account.otp.otherChannel')}</UiButton>}
      </div>
    </>
  );
}
