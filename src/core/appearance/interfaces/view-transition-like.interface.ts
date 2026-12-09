/** The part of the browser's ViewTransition object this app uses. */
export interface ViewTransitionLike {
  readonly finished: Promise<void>;
  readonly ready?: Promise<void>;
  readonly updateCallbackDone?: Promise<void>;
  skipTransition?: () => void;
}
