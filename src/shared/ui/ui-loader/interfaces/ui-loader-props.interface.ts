import type { UiLoaderMode } from '../enums/ui-loader-mode.enum';

export interface UiLoaderProps {
  label: string;
  /** Said after `slowAfterMs` if loading is still going on. */
  slowLabel?: string;
  slowAfterMs?: number;
  mode?: UiLoaderMode;
}
