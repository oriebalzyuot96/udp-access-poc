import { useId } from 'react';
import '../styles/ui-toggle.scss';
import type { UiToggleProps } from '../interfaces/ui-toggle-props.interface';

export function UiToggle({ label, hint, checked, onChange }: UiToggleProps) {
  const hintId = useId();
  return (
    <div className="ui-toggle">
      <span className="ui-toggle__text">
        <span className="ui-toggle__label">{label}</span>
        {hint && <span id={hintId} className="ui-toggle__hint">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        className="ui-toggle__switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={hint ? hintId : undefined}
        onClick={() => onChange(!checked)}
      >
        <span className="ui-toggle__thumb" aria-hidden="true" />
      </button>
    </div>
  );
}
