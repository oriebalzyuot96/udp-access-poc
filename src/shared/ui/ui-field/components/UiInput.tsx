import { useId } from 'react';
import { UiInputType } from '../enums/ui-input-type.enum';
import '../styles/ui-field.scss';
import type { UiInputProps } from '../interfaces/ui-input-props.interface';

/** A labelled text field. The error is tied to the field and read when it gets focus. Passwords use UiPasswordField. */
export function UiInput({
  label, placeholder, value, onChange, error, hint, readOnly, lang, dir, required,
  type = UiInputType.Text, autoComplete, inputMode, autoFocus, maxLength,
}: UiInputProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>{label}</label>
      {hint && <p id={hintId} className="ui-field__hint">{hint}</p>}
      <div className="ui-field__control">
        <input
          id={id}
          placeholder={placeholder}
          className="ui-field__input"
          type={type}
          value={value}
          readOnly={readOnly}
          lang={lang}
          dir={dir}
          required={required}
          autoComplete={autoComplete}
          inputMode={inputMode}
          autoFocus={autoFocus}
          maxLength={maxLength}
          spellCheck={type === UiInputType.Email ? false : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {error && <p id={errorId} className="ui-field__error">{error}</p>}
    </div>
  );
}
