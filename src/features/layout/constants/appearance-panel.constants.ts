import { Contrast } from '../../../core/appearance/enums/contrast.enum';
import { CursorSize } from '../../../core/appearance/enums/cursor-size.enum';
import { DarkSurface } from '../../../core/appearance/enums/dark-surface.enum';
import { MotionPreference } from '../../../core/appearance/enums/motion-preference.enum';
import { ReadingSpacing } from '../../../core/appearance/enums/reading-spacing.enum';
import { TextSize } from '../../../core/appearance/enums/text-size.enum';
import { ThemePreference } from '../../../core/appearance/enums/theme-preference.enum';
import { IconName } from '../../../shared/ui';
import { AppearanceTab } from '../enums/appearance-tab.enum';
import type { AppearanceChoice } from '../interfaces/appearance-choice.interface';
import type { AppearanceSwitch } from '../interfaces/appearance-switch.interface';

// Every option of the panel, as data. Labels and hints are keys in public/i18n.

export const APPEARANCE_TABS: AppearanceChoice<AppearanceTab>[] = [
  { value: AppearanceTab.Display, label: 'a11y.tab.display', icon: IconName.Sun },
  { value: AppearanceTab.Reading, label: 'a11y.tab.reading', icon: IconName.List },
  { value: AppearanceTab.Motion, label: 'a11y.tab.motion', icon: IconName.Play },
];

export const THEME_CHOICES: AppearanceChoice<ThemePreference>[] = [
  { value: ThemePreference.System, label: 'a11y.theme.system' },
  { value: ThemePreference.Light, label: 'a11y.theme.light' },
  { value: ThemePreference.Dark, label: 'a11y.theme.dark' },
  { value: ThemePreference.Mixed, label: 'a11y.theme.mixed' },
];

export const DARK_SURFACE_CHOICES: AppearanceChoice<DarkSurface>[] = [
  { value: DarkSurface.Navy, label: 'a11y.darkSurface.navy', hint: 'a11y.darkSurface.navy.hint' },
  { value: DarkSurface.Graphite, label: 'a11y.darkSurface.graphite', hint: 'a11y.darkSurface.graphite.hint' },
  { value: DarkSurface.Black, label: 'a11y.darkSurface.black', hint: 'a11y.darkSurface.black.hint' },
];

export const CONTRAST_CHOICES: AppearanceChoice<Contrast>[] = [
  { value: Contrast.Normal, label: 'a11y.contrast.normal', hint: 'a11y.contrast.normal.hint' },
  { value: Contrast.High, label: 'a11y.contrast.high', hint: 'a11y.contrast.high.hint' },
  { value: Contrast.Yellow, label: 'a11y.contrast.yellow', hint: 'a11y.contrast.yellow.hint' },
  { value: Contrast.Greyscale, label: 'a11y.contrast.greyscale', hint: 'a11y.contrast.greyscale.hint' },
];

export const SPACING_CHOICES: AppearanceChoice<ReadingSpacing>[] = [
  { value: ReadingSpacing.Normal, label: 'a11y.spacing.normal' },
  { value: ReadingSpacing.Relaxed, label: 'a11y.spacing.relaxed' },
];

export const CURSOR_CHOICES: AppearanceChoice<CursorSize>[] = [
  { value: CursorSize.Normal, label: 'a11y.cursor.normal' },
  { value: CursorSize.Large, label: 'a11y.cursor.large' },
  { value: CursorSize.Larger, label: 'a11y.cursor.larger' },
];

export const MOTION_CHOICES: AppearanceChoice<MotionPreference>[] = [
  { value: MotionPreference.System, label: 'a11y.motion.system' },
  { value: MotionPreference.Reduce, label: 'a11y.motion.reduce' },
  { value: MotionPreference.Full, label: 'a11y.motion.full' },
];

export const READING_SWITCHES: AppearanceSwitch[] = [
  { key: 'readableFont', label: 'a11y.readableFont', hint: 'a11y.readableFont.hint' },
  { key: 'cairoFont', label: 'a11y.cairoFont', hint: 'a11y.cairoFont.hint' },
  { key: 'underlineLinks', label: 'a11y.underlineLinks', hint: 'a11y.underlineLinks.hint' },
];

export const TEXT_SIZE_LABEL: Record<TextSize, string> = {
  [TextSize.Small]: '90%',
  [TextSize.Default]: '100%',
  [TextSize.Large]: '115%',
  [TextSize.Larger]: '130%',
};
