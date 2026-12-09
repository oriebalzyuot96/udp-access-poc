import type { TextSize } from '../enums/text-size.enum';
import type { Contrast } from '../enums/contrast.enum';
import type { MotionPreference } from '../enums/motion-preference.enum';
import type { Toggle } from '../enums/toggle.enum';
import type { DarkSurface } from '../enums/dark-surface.enum';
import type { ReadingSpacing } from '../enums/reading-spacing.enum';
import type { CursorSize } from '../enums/cursor-size.enum';

/** Every value becomes a data attribute on <html>; styles/a11y.css reads them. */
export interface DisplaySettings {
  textSize: TextSize;
  contrast: Contrast;
  motion: MotionPreference;
  readableFont: Toggle;
  cairoFont: Toggle;
  darkSurface: DarkSurface;
  underlineLinks: Toggle;
  spacing: ReadingSpacing;
  cursor: CursorSize;
}
