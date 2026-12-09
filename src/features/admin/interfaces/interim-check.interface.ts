import type { InterimCheckId } from '../enums/interim-check-id.enum';

/** One automatic check of the interim form, with its result in words. */
export interface InterimCheck {
  id: InterimCheckId;
  ok: boolean;
  text: string;
}
