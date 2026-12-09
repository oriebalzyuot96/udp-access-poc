import type { ReactNode } from 'react';
import type { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { UiSwalVariant } from '../enums/ui-swal-variant.enum';
import type { UiConfirmTone } from '../enums/ui-confirm-tone.enum';

export interface UiConfirmDialogProps {
  open: boolean;
  title: string;
  /** One line under the title. */
  message?: string;
  /** Anything to show before the choice: who, what changes. */
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  confirmIcon?: IconName;
  /** The animated picture on top. Defaults to one that fits the tone. */
  variant?: UiSwalVariant;
  tone?: UiConfirmTone;
  onConfirm: () => void;
  /** Cancel button, Escape, the close button or a click outside. */
  onCancel: () => void;
}
