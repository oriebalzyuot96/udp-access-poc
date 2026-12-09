import { useId, useState, type KeyboardEvent } from 'react';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIconButton } from '../../ui-button/components/UiIconButton';
import { UiButtonSize } from '../../ui-button/enums/ui-button-size.enum';
import '../../ui-field/styles/ui-field.scss';
import '../styles/ui-password-field.scss';
import type { UiPasswordFieldProps } from '../interfaces/ui-password-field-props.interface';

/**
 * The project's one password field: a lock at the start, a show/hide button at the end, a warning while
 * Caps Lock is on, and the error tied to the field. A password is always typed left to right, so the
 * whole control is left to right too, on Arabic pages as well; the icons never cover the text. The
 * browser's own show button is switched off so there is only one.
 */
export function UiPasswordField({ label, value, onChange, autoComplete, revealLabel, capsLockLabel, error, hint, required, autoFocus }: UiPasswordFieldProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const capsId = `${id}-caps`;
  const describedBy = [hint && hintId, capsLock && capsId, error && errorId].filter(Boolean).join(' ') || undefined;
  const readCapsLock = (event: KeyboardEvent<HTMLInputElement>): void => setCapsLock(event.getModifierState('CapsLock'));

  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>{label}</label>
      {hint && <p id={hintId} className="ui-field__hint">{hint}</p>}
      <div className="ui-password" dir="ltr">
        <UiIcon name={IconName.Lock} className="ui-password__lock" />
        <input
          id={id}
          className="ui-field__input ui-password__input"
          type={shown ? 'text' : 'password'}
          value={value}
          required={required}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={readCapsLock}
          onKeyUp={readCapsLock}
          onBlur={() => setCapsLock(false)}
        />
        <UiIconButton
          icon={shown ? IconName.EyeOff : IconName.Eye}
          label={shown ? revealLabel.hide : revealLabel.show}
          size={UiButtonSize.Sm}
          className="ui-password__reveal"
          aria-pressed={shown}
          aria-controls={id}
          onClick={() => setShown((s) => !s)}
        />
      </div>
      {capsLock && (
        <p id={capsId} className="ui-password__caps" role="status">
          <UiIcon name={IconName.Alert} />
          {capsLockLabel}
        </p>
      )}
      {error && <p id={errorId} className="ui-field__error">{error}</p>}
    </div>
  );
}
