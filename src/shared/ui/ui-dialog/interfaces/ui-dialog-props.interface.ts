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
  /** An alert-style dialog: a picture on top, then the title and text centred, and centred buttons. */
  hero?: ReactNode;
}
