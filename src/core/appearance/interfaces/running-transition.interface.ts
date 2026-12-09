import type { ViewTransitionLike } from './view-transition-like.interface';

/** A transition in progress, and the changes that joined it before its snapshot was taken. */
export interface RunningTransition {
  transition?: ViewTransitionLike;
  readonly applies: (() => void)[];
  updated: boolean;
}
