import { useId, useState } from 'react';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { UaePassIdentifyFormProps } from '../interfaces/uae-pass-identify-form-props.interface';
import '../styles/uae-pass.scss';

/** The real page's form: one field, "Remember me", a grey-blue Login button, then the account links. */
export function UaePassIdentifyForm({ value, onChange, error, onSubmit }: UaePassIdentifyFormProps) {
  const { t } = useI18n();
  const id = useId();
  const [remember, setRemember] = useState(true);
  return (
    <>
      <h1 className="uae__title">{t('uaePass.login.title')}</h1>
      <form className="uae__form" onSubmit={onSubmit} noValidate>
        <label className="u-visually-hidden" htmlFor={id}>{t('uaePass.identify.label')}</label>
        <input
          id={id}
          className="uae__input"
          dir="ltr"
          value={value}
          placeholder={t('uaePass.login.placeholder')}
          autoComplete="username"
          autoFocus
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        {error && <p id={`${id}-error`} className="uae__error" role="alert">{error}</p>}
        <label className="uae__remember">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>{t('uaePass.login.remember')}</span>
        </label>
        <button type="submit" className="uae__login">{t('uaePass.login.submit')}</button>
      </form>
      <hr className="uae__rule" />
      <p className="uae__have">{t('uaePass.login.noAccount')} <span className="uae__green">{t('uaePass.login.create')}</span></p>
      <p className="uae__have"><span className="uae__green">{t('uaePass.login.recover')}</span></p>
    </>
  );
}
