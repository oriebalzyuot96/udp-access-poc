import type { UiTone } from '../../ui-tone/enums/ui-tone.enum';

export interface ToastValue {
  notify: (text: string, tone?: UiTone) => void;
}
