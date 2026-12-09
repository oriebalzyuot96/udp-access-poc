import { ResolvedTheme } from '../enums/resolved-theme.enum';
import { ThemePreference } from '../enums/theme-preference.enum';
import type { DisplaySettings } from '../interfaces/display-settings.interface';

const darkQuery = (): MediaQueryList => window.matchMedia('(prefers-color-scheme: dark)');

/** True when the operating system asks for dark. */
export function systemPrefersDark(): boolean {
  return darkQuery().matches;
}

/** Works out "system" from the operating system's choice. */
export function resolveTheme(theme: ThemePreference, systemDark: boolean = systemPrefersDark()): ResolvedTheme {
  if (theme === ThemePreference.System) return systemDark ? ResolvedTheme.Dark : ResolvedTheme.Light;
  return theme === ThemePreference.Dark ? ResolvedTheme.Dark : theme === ThemePreference.Mixed ? ResolvedTheme.Mixed : ResolvedTheme.Light;
}

/** Calls `onChange` when the operating system switches light/dark. Returns the cleanup. */
export function watchSystemTheme(onChange: () => void): () => void {
  const query = darkQuery();
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

// The DOM writes are synchronous on purpose: a view transition snapshots the page right after them.

export function writeTheme(theme: ResolvedTheme): void {
  document.documentElement.dataset['theme'] = theme;
}

export function writeDisplay(display: DisplaySettings): void {
  const data = document.documentElement.dataset;
  for (const [key, value] of Object.entries(display)) data[key] = value;
}
