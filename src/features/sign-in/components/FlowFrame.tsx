import { useEffect } from 'react';
import { Link } from 'react-router';
import { Language } from '../../../core/appearance/enums/language.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { cx, IconName, UiHelp, UiIcon, UiIconButton } from '../../../shared/ui';
import type { FlowFrameProps } from '../interfaces/flow-frame-props.interface';
import '../styles/sign-in-flow.scss';

/**
 * The frame of the sign-in pages that, in the real system, are not part of the app: ADAFSA's hosted
 * sign-in (External ID) and the identity provider. A band says it is a simulation.
 */
export function FlowFrame({ look, title, back, help, children }: FlowFrameProps) {
  const { t, lang, setLang } = useI18n();
  useEffect(() => {
    document.title = `${title} · ${t('app.name')}`;
  }, [title, t]);
  const other = lang === Language.English ? Language.Arabic : Language.English;
  return (
    <div className={cx('flow', `flow--${look}`)}>
      <header className="flow__bar">
        <Link to={back.to} className="flow__back">
          <UiIcon name={IconName.ArrowStart} />
          <span>{back.label}</span>
        </Link>
        <span className="flow__sim">
          <UiIcon name={IconName.Flask} />
          {t('flow.simulated')}
        </span>
        <UiHelp title={t('help.title')} label={t('help.open', { page: title })} subtitle={title}>
          {help ?? <p>{t('help.flow.default')}</p>}
        </UiHelp>
        <UiIconButton icon={IconName.Globe} label={t('shell.language')} text={other === Language.Arabic ? 'عربي' : 'EN'} lang={other} onClick={() => setLang(other)} />
      </header>
      <main className="flow__main" id="main">{children}</main>
    </div>
  );
}
