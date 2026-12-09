import type { UiDialogPlacement } from '../enums/ui-dialog-placement.enum';
import type { ReactNode } from 'react';

export interface UiDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  placement: UiDialogPlacement;
  children: ReactNode;
  footer?: ReactNode;
}
