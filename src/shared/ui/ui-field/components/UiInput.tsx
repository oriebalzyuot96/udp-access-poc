import { useId, useState } from 'react';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiInputType } from '../enums/ui-input-type.enum';
import '../styles/ui-field.scss';
import type { UiInputProps } from '../interfaces/ui-input-props.interface';

/** A labelled text field. The error is tied to the field and read when it gets focus. Passwords can be shown. */
export function UiInput({
  label, value, onChange, error, hint, readOnly, lang, dir, required,
  type = UiInputType.Text, autoComplete, inputMode, revealLabel, autoFocus, maxLength,
}: UiInputProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  const isPassword = type === UiInputType.Password;
  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>{label}</label>
      {hint && <p id={hintId} className="ui-field__hint">{hint}</p>}
      <div className="ui-field__control">
        <input
          id={id}
          className="ui-field__input"
          type={isPassword && shown ? UiInputType.Text : type}
          value={value}
          readOnly={readOnly}
          lang={lang}
          dir={dir}
          required={required}
          autoComplete={autoComplete}
          inputMode={inputMode}
          autoFocus={autoFocus}
          maxLength={maxLength}
          spellCheck={isPassword || type === UiInputType.Email ? false : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
        {isPassword && revealLabel && (
          <button type="button" className="ui-field__reveal" aria-pressed={shown} aria-label={shown ? revealLabel.hide : revealLabel.show} onClick={() => setShown((s) => !s)}>
            <UiIcon name={shown ? IconName.EyeOff : IconName.Eye} />
          </button>
        )}
      </div>
      {error && <p id={errorId} className="ui-field__error">{error}</p>}
    </div>
  );
}
