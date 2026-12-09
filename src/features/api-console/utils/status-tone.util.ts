import { UiTone } from '../../../shared/ui';

/** Green for 2xx, amber for 4xx, red for 5xx and no answer. */
export function statusTone(status: number): UiTone {
  if (status >= 200 && status < 300) return UiTone.Success;
  if (status >= 400 && status < 500) return UiTone.Warning;
  return UiTone.Danger;
}
