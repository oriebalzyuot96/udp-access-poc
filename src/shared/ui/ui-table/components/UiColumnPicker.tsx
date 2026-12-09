import { useEffect, useId, useRef, useState } from 'react';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { UiButton } from '../../ui-button/components/UiButton';
import { UiButtonVariant } from '../../ui-button/enums/ui-button-variant.enum';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import type { UiColumnPickerProps } from '../interfaces/ui-column-picker-props.interface';

/**
 * "Columns" button that opens a small panel of checkboxes. Primary columns are ticked and locked;
 * the others can be shown or hidden. Escape or a click outside closes it.
 */
export function UiColumnPicker<T>({ label, hint, columns, hidden, onToggle }: UiColumnPickerProps<T>) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent): void => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const shown = columns.length - hidden.size;
  return (
    <div className="ui-columns" ref={root}>
      <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Layers} iconEnd={IconName.ChevronDown} className="ui-columns__button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {label}
        <span className="ui-columns__count" dir="ltr">{shown}/{columns.length}</span>
      </UiButton>
      {open && (
        <div id={id} className="ui-columns__panel" role="group" aria-label={label}>
          <p className="ui-columns__hint">{hint}</p>
          <ul className="ui-columns__list">
            {columns.map((c, index) => {
              const locked = index === 0 || c.primary === true;
              return (
                <li key={c.id}>
                  <label className="ui-columns__item">
                    <input type="checkbox" checked={!hidden.has(c.id)} disabled={locked} onChange={() => onToggle(c.id)} />
                    <span>{c.header}</span>
                    {locked && <UiIcon name={IconName.Lock} className="ui-columns__lock" />}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
