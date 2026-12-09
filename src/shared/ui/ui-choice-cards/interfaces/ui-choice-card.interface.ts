import type { ReactNode } from 'react';

export interface UiChoiceCard<T extends string> {
  value: T;
  label: string;
  hint?: string;
  /** A small picture of the choice (theme thumbnail, colour swatch). Decorative. */
  art?: ReactNode;
}
