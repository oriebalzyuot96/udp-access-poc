import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router';
import { useAppearance } from '../../../core/appearance/providers/AppearanceProvider';
import { Language } from '../../../core/appearance/enums/language.enum';
import { ResolvedTheme } from '../../../core/appearance/enums/resolved-theme.enum';
import { ThemePreference } from '../../../core/appearance/enums/theme-preference.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { enabledRoutes } from '../../../core/routes/constants/routes.constants';
import { NavBadge } from '../../../core/routes/enums/nav-badge.enum';
import { RouteArea } from '../../../core/routes/enums/route-area.enum';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import type { AppRoute } from '../../../core/routes/interfaces/app-route.interface';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiAvatar, UiDialog, UiDialogPlacement, UiIcon, UiIconButton } from '../../../shared/ui';
import { AppearancePanel } from './AppearancePanel';
import '../styles/shell.scss';

function NavList({ routes, counts, onNavigate }: { routes: AppRoute[]; counts: Record<NavBadge, number>; onNavigate?: () => void }) {
  const { t } = useI18n();
  return (
    <ul className="nav__list">
      {routes.map(({ path, nav }) =>
        nav ? (
          <li key={path}>
            <NavLink to={path} end={nav.end} className="nav__link" onClick={onNavigate}>
              <UiIcon name={nav.icon} />
              <span className="nav__text">{t(nav.label)}</span>
              {nav.badge && counts[nav.badge] > 0 && (
                <span className="nav__count" aria-label={t('nav.waitingCount', { count: counts[nav.badge] })}>{counts[nav.badge]}</span>
              )}
            </NavLink>
          </li>
        ) : null,
      )}
    </ul>
  );
}

/** The frame round every page: top bar, menu (rail on desktop, drawer on phones) and the accessibility panel. */
export function Shell({ children }: { children: ReactNode }) {
  const { t, lang, setLang, local } = useI18n();
  const { resolvedTheme, setTheme, sound, setSound } = useAppearance();
  const { person, signOut } = useSession();
  const { approvals, settings } = useAccessStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closePanel = useCallback(() => setPanelOpen(false), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const area = !person ? null : person.population === UserPopulation.Customer ? RouteArea.Portal : RouteArea.Admin;
  const routes = useMemo(() => enabledRoutes(settings.features).filter((r) => r.nav && area && (r.area === area || r.area === RouteArea.Shared)), [settings.features, area]);
  const counts: Record<NavBadge, number> = {
    [NavBadge.WaitingApprovals]: approvals.filter((a) => a.status === ApprovalStatus.Waiting && a.submittedBy !== person?.id).length,
  };
  // A new page starts at the top, and keyboard and screen-reader users start reading from its content.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  const isDark = resolvedTheme === ResolvedTheme.Dark;
  const otherLang = lang === Language.English ? Language.Arabic : Language.English;

  return (
    <div className="shell">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        {t('shell.skip')}
      </a>
      <header className="topbar">
        {routes.length > 0 && (
          <UiIconButton icon={IconName.Menu} label={t('shell.menu')} className="topbar__menu" aria-expanded={drawerOpen} onClick={() => setDrawerOpen(true)} />
        )}
        <a href={`#${RoutePath.SignIn}`} className="brand">
          <img src="./brand/adafsa-logo.png" alt={t('app.org')} className="brand__logo" width="106" height="40" />
          <span className="brand__text">
            <span className="brand__name">{t('app.name')}</span>
            <span className="brand__sub">{t('app.subtitle')}</span>
          </span>
        </a>
        <div className="topbar__actions">
          <UiIconButton icon={IconName.Globe} label={t('shell.language')} text={otherLang === Language.Arabic ? 'عربي' : 'EN'} lang={otherLang} onClick={() => setLang(otherLang)} />
          <UiIconButton
            icon={isDark ? IconName.Sun : IconName.Moon}
            label={t(isDark ? 'shell.lightTheme' : 'shell.darkTheme')}
            onClick={() => setTheme(isDark ? ThemePreference.Light : ThemePreference.Dark)}
          />
          {settings.features.sound && (
            <UiIconButton icon={sound ? IconName.Volume : IconName.VolumeOff} label={t('a11y.sound')} aria-pressed={sound} onClick={() => setSound(!sound)} />
          )}
          {settings.features.accessibilityPanel && (
            <UiIconButton icon={IconName.Accessibility} label={t('a11y.title')} aria-haspopup="dialog" onClick={() => setPanelOpen(true)} />
          )}
          {person && (
            <div className="topbar__user">
              <UiAvatar name={local(person.name)} src={person.avatar} />
              <span className="topbar__user-name">{local(person.name)}</span>
              <UiIconButton icon={IconName.Logout} label={t('shell.signOut')} onClick={() => { signOut(); navigate(RoutePath.SignIn); }} />
            </div>
          )}
        </div>
      </header>

      <div className="shell__body">
        {routes.length > 0 && (
          <nav className="nav nav--rail" aria-label={t('shell.navigation')}>
            <NavList routes={routes} counts={counts} />
          </nav>
        )}
        <main id="main" ref={main} className="shell__main" tabIndex={-1}>
          {children}
        </main>
      </div>

      <UiDialog open={drawerOpen} onClose={closeDrawer} placement={UiDialogPlacement.Start} title={t('shell.navigation')}>
        <nav className="nav" aria-label={t('shell.navigation')}>
          <NavList routes={routes} counts={counts} onNavigate={closeDrawer} />
        </nav>
      </UiDialog>
      <AppearancePanel open={panelOpen} onClose={closePanel} />
    </div>
  );
}
