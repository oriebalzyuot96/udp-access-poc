import { useState } from 'react';
import { UiIconButton } from '../../ui-button/components/UiIconButton';
import { UiDialog } from '../../ui-dialog/components/UiDialog';
import { UiDialogPlacement } from '../../ui-dialog/enums/ui-dialog-placement.enum';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiTag } from '../../ui-tag/components/UiTag';
import type { UiHelpProps } from '../interfaces/ui-help-props.interface';
import '../styles/ui-help.scss';

/**
 * Help that stays out of the way: an info button that opens a side drawer (a bottom sheet on phones).
 * Closed by default; Escape, the cross or a click outside closes it, and focus returns to the button.
 */
export function UiHelp({ title, label, subtitle, refs, withText, children }: UiHelpProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <UiIconButton
        icon={IconName.Info}
        label={label ?? title}
        text={withText ? title : undefined}
        className="ui-help__button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      />
      <UiDialog open={open} onClose={() => setOpen(false)} title={title} subtitle={subtitle} placement={UiDialogPlacement.End}>
        <div className="ui-help__body">{children}</div>
        {refs && refs.length > 0 && (
          <ul className="ui-help__refs">
            {refs.map((r) => <li key={r}><UiTag>{r}</UiTag></li>)}
          </ul>
        )}
      </UiDialog>
    </>
  );
}
