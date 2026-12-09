import { useId } from 'react';
import { cx } from '../../utils/cx.util';
import '../styles/ui-field.scss';
import type { UiTextareaProps } from '../interfaces/ui-textarea-props.interface';

/** A labelled multi-line field; `code` makes it a left-to-right monospace editor for JSON. */
export function UiTextarea({ label, placeholder, value, onChange, error, hint, rows = 6, code }: UiTextareaProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>{label}</label>
      {hint && <p id={hintId} className="ui-field__hint">{hint}</p>}
      <textarea
        id={id}
        placeholder={placeholder}
        className={cx('ui-field__input', 'ui-field__input--area', code && 'ui-field__input--code')}
        value={value}
        rows={rows}
        dir={code ? 'ltr' : undefined}
        spellCheck={code ? false : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <p id={errorId} className="ui-field__error">{error}</p>}
    </div>
  );
}
