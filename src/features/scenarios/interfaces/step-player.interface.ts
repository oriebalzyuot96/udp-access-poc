export interface StepPlayer {
  /** The step on show, from 0. */
  index: number;
  playing: boolean;
  /** The last step has been reached. */
  done: boolean;
  play: () => void;
  pause: () => void;
  next: () => void;
  back: () => void;
  reset: () => void;
  goTo: (index: number) => void;
}
