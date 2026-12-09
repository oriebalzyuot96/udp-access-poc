import { MotionPreference } from '../enums/motion-preference.enum';
import { ViewTransitionKind } from '../enums/view-transition-kind.enum';
import type { RunningTransition } from '../interfaces/running-transition.interface';
import type { TransitionDocument } from '../types/transition-document.type';

// Same approach as Digital.Contracts.UI (core/services/appearance/view-transition.util.ts).
// The styles that animate it are in styles/base/_view-transition.scss.

const KIND_ATTR = 'vt';
const TO_ATTR = 'vtTo';
const ORIGIN_X = '--vt-x';
const ORIGIN_Y = '--vt-y';
const running = new WeakMap<Document, RunningTransition>();
const ignore = (): void => undefined;

/** The panel's motion choice wins; "system" follows the operating system. */
export function prefersReducedMotion(doc: Document = document): boolean {
  const motion = doc.documentElement.dataset['motion'];
  if (motion === MotionPreference.Reduce) return true;
  if (motion === MotionPreference.Full) return false;
  return doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Applies a whole-page change inside a view transition, so the old page animates into the new one.
 * Browsers without view transitions, and reduced motion, apply it at once. A change made while a
 * transition is still taking its snapshot joins that transition instead of starting another.
 * `to` (for example `dark`) lets the styles pick a direction for the reveal.
 * `apply` must update the DOM synchronously: in React, wrap state updates in flushSync.
 */
export function runViewTransition(apply: () => void, kind: ViewTransitionKind = ViewTransitionKind.Fade, to?: string, doc: Document = document): void {
  const tdoc = doc as TransitionDocument;
  if (typeof tdoc.startViewTransition !== 'function' || prefersReducedMotion(doc)) {
    apply();
    return;
  }
  const current = running.get(doc);
  if (current && !current.updated) {
    current.applies.push(apply);
    return;
  }
  current?.transition?.skipTransition?.();

  const root = doc.documentElement;
  root.dataset[KIND_ATTR] = kind;
  if (to) root.dataset[TO_ATTR] = to;
  else delete root.dataset[TO_ATTR];

  const entry: RunningTransition = { applies: [apply], updated: false };
  const transition = tdoc.startViewTransition.call(doc, () => {
    entry.updated = true;
    for (const update of entry.applies) update();
  });
  entry.transition = transition;
  running.set(doc, entry);
  transition.ready?.catch(ignore);
  transition.updateCallbackDone?.catch(ignore);

  const done = (): void => {
    if (running.get(doc) === entry) running.delete(doc);
    if (root.dataset[KIND_ATTR] === kind) {
      delete root.dataset[KIND_ATTR];
      delete root.dataset[TO_ATTR];
    }
  };
  transition.finished.then(done, done);
}

/**
 * Remembers where the last click or tap was, so a reveal grows from the button that was pressed.
 * A key press clears it and the reveal starts from the top centre. Returns the cleanup.
 */
export function trackViewTransitionOrigin(doc: Document = document): () => void {
  const root = doc.documentElement;
  const onDown = (event: PointerEvent): void => {
    root.style.setProperty(ORIGIN_X, `${Math.round(event.clientX)}px`);
    root.style.setProperty(ORIGIN_Y, `${Math.round(event.clientY)}px`);
  };
  const onKey = (): void => {
    root.style.removeProperty(ORIGIN_X);
    root.style.removeProperty(ORIGIN_Y);
  };
  doc.addEventListener('pointerdown', onDown, { capture: true, passive: true });
  doc.addEventListener('keydown', onKey, { capture: true, passive: true });
  return () => {
    doc.removeEventListener('pointerdown', onDown, { capture: true });
    doc.removeEventListener('keydown', onKey, { capture: true });
  };
}
