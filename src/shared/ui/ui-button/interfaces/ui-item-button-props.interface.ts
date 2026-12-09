import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface UiItemButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Any content: a picture, two lines of text, a number. The feature lays it out with its own class. */
  children: ReactNode;
}
