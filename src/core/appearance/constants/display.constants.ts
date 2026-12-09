import { Contrast } from '../enums/contrast.enum';
import { CursorSize } from '../enums/cursor-size.enum';
import { DarkSurface } from '../enums/dark-surface.enum';
import { MotionPreference } from '../enums/motion-preference.enum';
import { ReadingSpacing } from '../enums/reading-spacing.enum';
import { TextSize } from '../enums/text-size.enum';
import { Toggle } from '../enums/toggle.enum';
import type { DisplaySettings } from '../interfaces/display-settings.interface';

export const DEFAULT_DISPLAY: DisplaySettings = {
  textSize: TextSize.Default,
  contrast: Contrast.Normal,
  motion: MotionPreference.System,
  readableFont: Toggle.Off,
  cairoFont: Toggle.Off,
  darkSurface: DarkSurface.Graphite,
  underlineLinks: Toggle.Off,
  spacing: ReadingSpacing.Normal,
  cursor: CursorSize.Normal,
};
