import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiButtonVariant, UiIcon } from '../../../shared/ui';
import { CONSENT_FIELDS } from '../constants/sign-in-flow.constants';
import { PhoneScreen } from '../enums/phone-screen.enum';
import type { UaePassPhoneProps } from '../interfaces/uae-pass-phone-props.interface';

const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** A drawing of the person's phone with the identity app: approve the request, then agree to share data. */
export function UaePassPhone({ personName, screen, seconds, onApprove, onAllow, onDecline }: UaePassPhoneProps) {
  const { t } = useI18n();
  return (
    <figure className="phone" aria-label={t('uaePass.phone.label')}>
      <div className="phone__screen">
        <div className="phone__status" aria-hidden="true"><span>9:41</span><span>●●● ▮</span></div>
        <div className="phone__app">
          <UiIcon name={IconName.Fingerprint} />
          <span>{t('uaePass.phone.app')}</span>
        </div>

        {screen === PhoneScreen.Request && (
          <div className="phone__body">
            <p className="phone__eyebrow">{t('uaePass.phone.request')}</p>
            <p className="phone__title">{t('uaePass.phone.requestTitle')}</p>
            <p className="phone__text">{t('uaePass.phone.requestText', { name: personName })}</p>
            <p className="phone__timer"><UiIcon name={IconName.Clock} /> <span dir="ltr">{clock(seconds)}</span></p>
            <div className="phone__actions">
              <UiButton fullWidth icon={IconName.Fingerprint} onClick={onApprove}>{t('uaePass.phone.approve')}</UiButton>
              <UiButton fullWidth variant={UiButtonVariant.Ghost} onClick={onDecline}>{t('uaePass.phone.decline')}</UiButton>
            </div>
          </div>
        )}

        {screen === PhoneScreen.Consent && (
          <div className="phone__body">
            <p className="phone__eyebrow">{t('uaePass.consent.eyebrow')}</p>
            <p className="phone__title">{t('uaePass.consent.title')}</p>
            <ul className="phone__consent">
              {CONSENT_FIELDS.map((key) => <li key={key}><UiIcon name={IconName.Check} />{t(key)}</li>)}
            </ul>
            <div className="phone__actions">
              <UiButton fullWidth onClick={onAllow}>{t('uaePass.consent.allow')}</UiButton>
              <UiButton fullWidth variant={UiButtonVariant.Ghost} onClick={onDecline}>{t('uaePass.consent.deny')}</UiButton>
            </div>
          </div>
        )}

        {screen === PhoneScreen.Done && (
          <div className="phone__body phone__body--done">
            <span className="phone__done" aria-hidden="true"><UiIcon name={IconName.CheckCircle} /></span>
            <p className="phone__title">{t('uaePass.phone.done')}</p>
            <p className="phone__text">{t('uaePass.phone.doneText')}</p>
          </div>
        )}
      </div>
    </figure>
  );
}
