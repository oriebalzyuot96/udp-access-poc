import type { ThemePreference } from '../enums/theme-preference.enum';
import type { ResolvedTheme } from '../enums/resolved-theme.enum';
import type { DarkSurface } from '../enums/dark-surface.enum';
import type { DisplaySettings } from './display-settings.interface';
import type { SoundCue } from '../enums/sound-cue.enum';

export interface AppearanceValue {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  /** The theme on screen, with "system" worked out. */
  resolvedTheme: ResolvedTheme;
  /** Switches to the dark theme with this surface, in one animated change. */
  chooseDarkSurface: (surface: DarkSurface) => void;
  display: DisplaySettings;
  setDisplay: <K extends keyof DisplaySettings>(key: K, value: DisplaySettings[K]) => void;
  stepText: (direction: 1 | -1) => void;
  canStepText: (direction: 1 | -1) => boolean;
  resetDisplay: () => void;
  displayChanged: boolean;
  sound: boolean;
  setSound: (on: boolean) => void;
  cue: (cue: SoundCue) => void;
}
