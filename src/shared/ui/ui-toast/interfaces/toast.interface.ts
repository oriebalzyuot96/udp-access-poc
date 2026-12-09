import type { UiTone } from '../../ui-tone/enums/ui-tone.enum';

export interface Toast {
  id: number;
  tone: UiTone;
  text: string;
}
