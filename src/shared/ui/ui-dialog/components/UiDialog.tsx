import { useEffect, useId, useRef } from 'react';
import { useI18n } from '../../../../core/i18n/providers/I18nProvider';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import '../styles/ui-dialog.scss';
import type { UiDialogProps } from '../interfaces/ui-dialog-props.interface';

/**
 * Built on the native modal <dialog>: it traps focus, closes on Escape and makes the page inert.
 * Focus goes back to whatever opened it.
 */
export function UiDialog({ open, onClose, title, subtitle, placement, children, footer, hero }: UiDialogProps) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  const titleId = useId();
  const subtitleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement;
      // The page stops scrolling behind the dialog; keep the scrollbar's width so nothing moves sideways.
      const root = document.documentElement;
      root.style.setProperty('--scrollbar-width', `${window.innerWidth - root.clientWidth}px`);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onDialogClose = (): void => {
      if (opener.current instanceof HTMLElement) opener.current.focus();
      onClose();
    };
    dialog.addEventListener('close', onDialogClose);
    return () => dialog.removeEventListener('close', onDialogClose);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className={`ui-dialog ui-dialog--${placement}${hero ? ' ui-dialog--alert' : ''}`}
      aria-labelledby={titleId}
      aria-describedby={subtitle ? subtitleId : undefined}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close();
      }}
    >
      <div className="ui-dialog__body">
        <header className="ui-dialog__header">
          {hero && <div className="ui-dialog__hero">{hero}</div>}
          <div className="ui-dialog__heading">
            <h2 id={titleId} className="ui-dialog__title">{title}</h2>
            {subtitle && <p id={subtitleId} className="ui-dialog__subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="ui-icon-btn ui-dialog__x" aria-label={t('common.close')} onClick={() => ref.current?.close()}>
            <UiIcon name={IconName.Close} />
          </button>
        </header>
        {children && <div className="ui-dialog__content">{children}</div>}
        {footer && <footer className="ui-dialog__footer">{footer}</footer>}
      </div>
    </dialog>
  );
}
