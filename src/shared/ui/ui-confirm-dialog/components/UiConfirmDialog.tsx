import { useRef } from 'react';
import { UiButton } from '../../ui-button/components/UiButton';
import { UiButtonVariant } from '../../ui-button/enums/ui-button-variant.enum';
import { UiDialog } from '../../ui-dialog/components/UiDialog';
import { UiDialogPlacement } from '../../ui-dialog/enums/ui-dialog-placement.enum';
import { UiConfirmTone } from '../enums/ui-confirm-tone.enum';
import { UiSwalVariant } from '../enums/ui-swal-variant.enum';
import { UiAlertIcon } from './UiAlertIcon';
import '../styles/ui-swal-icon.scss';
import type { UiConfirmDialogProps } from '../interfaces/ui-confirm-dialog-props.interface';

const DEFAULT_VARIANT: Record<UiConfirmTone, UiSwalVariant> = {
  [UiConfirmTone.Default]: UiSwalVariant.Confirm,
  [UiConfirmTone.Danger]: UiSwalVariant.Danger,
  [UiConfirmTone.Warning]: UiSwalVariant.Warning,
  [UiConfirmTone.Success]: UiSwalVariant.Success,
};

/**
 * The project's one "are you sure?" dialog: a title, what is about to happen, and two buttons.
 * Cancel is the first and default focus, so Enter never confirms by accident.
 */
export function UiConfirmDialog({ open, title, message, children, confirmLabel, cancelLabel, confirmIcon, variant, tone = UiConfirmTone.Default, onConfirm, onCancel }: UiConfirmDialogProps) {
  // Closing after a confirm must not also report a cancel.
  const confirmed = useRef(false);
  const close = (): void => {
    if (confirmed.current) {
      confirmed.current = false;
      return;
    }
    onCancel();
  };
  return (
    <UiDialog
      open={open}
      onClose={close}
      placement={UiDialogPlacement.Center}
      title={title}
      subtitle={message}
      hero={<UiAlertIcon variant={variant ?? DEFAULT_VARIANT[tone]} />}
      footer={
        <>
          <UiButton variant={UiButtonVariant.Secondary} onClick={onCancel} data-autofocus>{cancelLabel}</UiButton>
          <UiButton
            icon={confirmIcon}
            className={tone === UiConfirmTone.Danger ? 'ui-confirm__danger' : undefined}
            onClick={() => {
              confirmed.current = true;
              onConfirm();
            }}
          >
            {confirmLabel}
          </UiButton>
        </>
      }
    >
      {children}
    </UiDialog>
  );
}
