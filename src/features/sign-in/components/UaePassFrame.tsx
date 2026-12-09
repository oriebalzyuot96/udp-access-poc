import { useEffect } from 'react';
import { Link } from 'react-router';
import { Language } from '../../../core/appearance/enums/language.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiHelp } from '../../../shared/ui';
import type { UaePassFrameProps } from '../interfaces/uae-pass-frame-props.interface';
import '../styles/sign-in-flow.scss';
import '../styles/uae-pass.scss';

const FOOTER_LINKS: TranslationKey[] = ['uaePass.footer.home', 'uaePass.footer.about', 'uaePass.footer.support', 'uaePass.footer.faq', 'uaePass.footer.kiosks', 'uaePass.footer.providers'];

/**
 * The UAE PASS sign-in page as the real one looks (ids.uaepass.ae): white page, gradient bar on top,
 * the fingerprint, one narrow column, grey-blue footer. A small strip says it is a simulation.
 */
export function UaePassFrame({ title, backTo, help, children }: UaePassFrameProps) {
  const { t, lang, setLang } = useI18n();
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <div className="uae">
      <div className="uae__bar" aria-hidden="true" />
      <main className="uae__main" id="main">
        <img className="uae__logo" src={`${import.meta.env.BASE_URL}uaepass/self_service.png`} alt="" width={177} height={60} />
        {children}
      </main>
      <footer className="uae__footer">
        <ul className="uae__links">
          {FOOTER_LINKS.map((key) => <li key={key}>{t(key)}</li>)}
        </ul>
        <p className="uae__copy">{t('uaePass.footer.copyright', { year: String(new Date().getFullYear()) })}</p>
        <p className="uae__sim">
          <span>{t('flow.simulated')}</span>
          <UiHelp title={t('help.title')} label={t('help.open', { page: title })} subtitle={title} withText>
            {help ?? <p>{t('help.flow.uaePass')}</p>}
          </UiHelp>
          <Link to={backTo}>{t('uaePass.backToAdafsa')}</Link>
          <button type="button" onClick={() => setLang(lang === Language.English ? Language.Arabic : Language.English)} lang={lang === Language.English ? 'ar' : 'en'}>
            {lang === Language.English ? 'عربي' : 'English'}
          </button>
        </p>
      </footer>
    </div>
  );
}
