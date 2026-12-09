import { useCallback, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useDismiss } from '../../hooks/use-dismiss.hook';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { cx } from '../../utils/cx.util';
import '../styles/ui-dropdown.scss';
import type { UiDropdownProps } from '../interfaces/ui-dropdown-props.interface';

/**
 * A drop-down list of our own (no browser select): a button that opens a list box. Arrow keys, Home / End,
 * Enter and Escape work, typing a letter jumps to it, and a tick marks the chosen option.
 */
export function UiDropdown({ label, options, value, onChange, emptyLabel, showLabel = true }: UiDropdownProps) {
  const id = useId();
  const listId = `${id}-list`;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const items = emptyLabel !== undefined ? [{ value: '', label: emptyLabel }, ...options] : options;
  const chosen = Math.max(0, items.findIndex((o) => o.value === value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(chosen);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close, button);

  const show = (at = chosen): void => {
    setActive(at);
    setOpen(true);
  };
  const pick = (index: number): void => {
    const item = items[index];
    if (item) onChange(item.value);
    setOpen(false);
    button.current?.focus();
  };
  const move = (to: number): void => setActive(Math.min(items.length - 1, Math.max(0, to)));

  const onKey = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => (open ? move(active + 1) : show()),
      ArrowUp: () => (open ? move(active - 1) : show()),
      Home: () => open && move(0),
      End: () => open && move(items.length - 1),
      Enter: () => (open ? pick(active) : show()),
      ' ': () => (open ? pick(active) : show()),
      Tab: () => setOpen(false),
    };
    const action = keys[event.key];
    if (action) {
      if (event.key !== 'Tab') event.preventDefault();
      action();
      return;
    }
    if (event.key.length === 1 && open) {
      const letter = event.key.toLocaleLowerCase();
      const next = items.findIndex((o, i) => i > active && o.label.toLocaleLowerCase().startsWith(letter));
      const first = items.findIndex((o) => o.label.toLocaleLowerCase().startsWith(letter));
      if (next >= 0 || first >= 0) move(next >= 0 ? next : first);
    }
  };

  return (
    <div className={cx('ui-dropdown', open && 'is-open')} ref={root}>
      <span id={`${id}-label`} className={showLabel ? 'ui-dropdown__label' : 'u-visually-hidden'}>{label}</span>
      <button
        ref={button}
        type="button"
        className={cx('ui-dropdown__button', value === '' && emptyLabel !== undefined && 'is-empty')}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
      >
        <span id={`${id}-value`} className="ui-dropdown__value">{items[chosen]?.label}</span>
        <UiIcon name={IconName.ChevronDown} className="ui-dropdown__chevron" />
      </button>
      {open && (
        <ul id={listId} className="ui-dropdown__list" role="listbox" aria-labelledby={`${id}-label`}>
          {items.map((o, i) => (
            <li
              key={o.value || '__empty'}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === chosen}
              className={cx('ui-dropdown__option', i === active && 'is-active', i === chosen && 'is-chosen')}
              onPointerMove={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(i)}
            >
              <span className="ui-dropdown__text">{o.label}</span>
              {i === chosen && <UiIcon name={IconName.Check} className="ui-dropdown__tick" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
