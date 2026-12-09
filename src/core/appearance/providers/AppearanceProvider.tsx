import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Contrast } from '../enums/contrast.enum';
import { CursorSize } from '../enums/cursor-size.enum';
import { DarkSurface } from '../enums/dark-surface.enum';
import { MotionPreference } from '../enums/motion-preference.enum';
import { ReadingSpacing } from '../enums/reading-spacing.enum';
import { StorageKey } from '../enums/storage-key.enum';
import { TextSize } from '../enums/text-size.enum';
import { ThemePreference } from '../enums/theme-preference.enum';
import { Toggle } from '../enums/toggle.enum';
import { parseEnum } from '../utils/parse-enum.util';
import { TEXT_STEPS } from '../constants/appearance.constants';
import { DEFAULT_DISPLAY } from '../constants/display.constants';
import type { DisplaySettings } from '../interfaces/display-settings.interface';
import { playCue } from '../services/sound.service';
import { SoundCue } from '../enums/sound-cue.enum';
import { storage } from '../services/storage.service';
import { resolveTheme, systemPrefersDark, watchSystemTheme, writeDisplay, writeTheme } from '../services/appearance-dom.service';
import { ResolvedTheme } from '../enums/resolved-theme.enum';
import { runViewTransition, trackViewTransitionOrigin } from '../services/view-transition.service';
import { ViewTransitionKind } from '../enums/view-transition-kind.enum';
import type { AppearanceValue } from '../interfaces/appearance-value.interface';

const AppearanceContext = createContext<AppearanceValue | null>(null);

function readDisplay(): DisplaySettings {
  const saved = storage.read<Partial<Record<keyof DisplaySettings, string>>>(StorageKey.Display) ?? {};
  return {
    textSize: parseEnum(TextSize, saved.textSize, DEFAULT_DISPLAY.textSize),
    contrast: parseEnum(Contrast, saved.contrast, DEFAULT_DISPLAY.contrast),
    motion: parseEnum(MotionPreference, saved.motion, DEFAULT_DISPLAY.motion),
    readableFont: parseEnum(Toggle, saved.readableFont, DEFAULT_DISPLAY.readableFont),
    cairoFont: parseEnum(Toggle, saved.cairoFont, DEFAULT_DISPLAY.cairoFont),
    darkSurface: parseEnum(DarkSurface, saved.darkSurface, DEFAULT_DISPLAY.darkSurface),
    underlineLinks: parseEnum(Toggle, saved.underlineLinks, DEFAULT_DISPLAY.underlineLinks),
    spacing: parseEnum(ReadingSpacing, saved.spacing, DEFAULT_DISPLAY.spacing),
    cursor: parseEnum(CursorSize, saved.cursor, DEFAULT_DISPLAY.cursor),
  };
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(() =>
    parseEnum(ThemePreference, storage.read(StorageKey.Theme), ThemePreference.System),
  );
  const [display, setDisplayState] = useState<DisplaySettings>(readDisplay);
  const [sound, setSoundState] = useState<boolean>(() => storage.read<boolean>(StorageKey.Sound) === true);

  const [systemDark, setSystemDark] = useState(systemPrefersDark);
  useEffect(() => watchSystemTheme(() => setSystemDark(systemPrefersDark())), []);
  const resolvedTheme = resolveTheme(theme, systemDark);

  // Keeps <html> in step with the state (first paint, and the operating system switching theme).
  useEffect(() => writeTheme(resolvedTheme), [resolvedTheme]);

  useEffect(() => writeDisplay(display), [display]);

  // A theme reveal grows from wherever the person last clicked or tapped.
  useEffect(() => trackViewTransitionOrigin(), []);

  const cue = useCallback((c: SoundCue) => {
    if (sound) playCue(c);
  }, [sound]);

  const value = useMemo<AppearanceValue>(() => {
    // Each change is drawn inside a view transition (as in Digital.Contracts.UI): the DOM and the
    // React tree update together in the callback, so the snapshot after it shows the new look.
    const saveDisplay = (next: DisplaySettings, kind: ViewTransitionKind = ViewTransitionKind.Fade): void => {
      storage.write(StorageKey.Display, next);
      runViewTransition(() => {
        writeDisplay(next);
        flushSync(() => setDisplayState(next));
      }, kind);
    };
    const index = TEXT_STEPS.indexOf(display.textSize);
    return {
      theme,
      setTheme: (next) => {
        if (next === theme) return;
        storage.write(StorageKey.Theme, next);
        const to = resolveTheme(next, systemDark);
        runViewTransition(
          () => {
            writeTheme(to);
            flushSync(() => setThemeState(next));
          },
          ViewTransitionKind.Reveal,
          to,
        );
      },
      resolvedTheme,
      chooseDarkSurface: (surface) => {
        const next = { ...display, darkSurface: surface };
        if (resolvedTheme === ResolvedTheme.Dark) {
          saveDisplay(next, ViewTransitionKind.Reveal);
          return;
        }
        storage.write(StorageKey.Theme, ThemePreference.Dark);
        storage.write(StorageKey.Display, next);
        runViewTransition(
          () => {
            writeTheme(ResolvedTheme.Dark);
            writeDisplay(next);
            flushSync(() => {
              setThemeState(ThemePreference.Dark);
              setDisplayState(next);
            });
          },
          ViewTransitionKind.Reveal,
          ResolvedTheme.Dark,
        );
      },
      display,
      // Contrast changes every colour, so it reveals like a theme; the rest cross-fade.
      setDisplay: (key, v) => saveDisplay({ ...display, [key]: v }, key === 'contrast' ? ViewTransitionKind.Reveal : ViewTransitionKind.Fade),
      canStepText: (direction) => TEXT_STEPS[index + direction] !== undefined,
      stepText: (direction) => {
        const next = TEXT_STEPS[index + direction];
        if (next) saveDisplay({ ...display, textSize: next });
      },
      resetDisplay: () => saveDisplay({ ...DEFAULT_DISPLAY }),
      displayChanged: JSON.stringify(display) !== JSON.stringify(DEFAULT_DISPLAY),
      sound,
      setSound: (on) => {
        setSoundState(on);
        storage.write(StorageKey.Sound, on);
        if (on) playCue(SoundCue.Tick);
      },
      cue,
    };
  }, [theme, resolvedTheme, systemDark, display, sound, cue]);

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): AppearanceValue {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error('useAppearance needs AppearanceProvider');
  return value;
}
