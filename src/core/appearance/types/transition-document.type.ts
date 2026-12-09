import type { ViewTransitionLike } from '../interfaces/view-transition-like.interface';

/** `document` where the browser may have startViewTransition (Chromium, Safari 18). */
export type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionLike;
};
