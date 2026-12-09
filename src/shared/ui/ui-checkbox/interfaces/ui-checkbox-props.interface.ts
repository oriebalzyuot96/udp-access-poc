import type { ReactNode } from 'react';

export interface UiCheckboxProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Shown after the label, at the far end (a lock, a count). */
  end?: ReactNode;
  className?: string;
}
