import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiIcon } from '../../../shared/ui';

/** A sample card at the top of the panel that shows every change as it is made. */
export function AppearancePreview() {
  const { t } = useI18n();
  return (
    <section className="a11y-preview" aria-label={t('a11y.preview')}>
      <span className="a11y-preview__eyebrow">{t('a11y.preview')}</span>
      <div className="a11y-preview__card">
        <span className="a11y-preview__icon" aria-hidden="true"><UiIcon name={IconName.Shield} /></span>
        <div className="a11y-preview__body">
          <p className="a11y-preview__heading">{t('a11y.preview.title')}</p>
          <p className="a11y-preview__text">
            {t('a11y.preview.text')}{' '}
            <a href="#/" tabIndex={-1} onClick={(e) => e.preventDefault()}>{t('a11y.preview.link')}</a>
          </p>
          <span className="a11y-preview__button" aria-hidden="true">{t('a11y.preview.button')}</span>
        </div>
      </div>
    </section>
  );
}
