import type { ReactNode } from 'react';

export interface UiCheckboxCardProps {
  label: string;
  meta?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}
