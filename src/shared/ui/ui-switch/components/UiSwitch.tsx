import { useId, type CSSProperties } from 'react';
import '../styles/ui-switch.scss';
import type { UiSwitchProps } from '../interfaces/ui-switch-props.interface';

/**
 * A button-style switch between a few options, with a pill that slides to the chosen one.
 * Still native radio inputs underneath, so Tab, the arrow keys and screen readers work as for any radio group.
 */
export function UiSwitch<T extends string>({ label, options, value, onChange }: UiSwitchProps<T>) {
  const name = useId();
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <fieldset className="ui-switch" style={{ '--count': options.length, '--index': index } as CSSProperties}>
      <legend className="u-visually-hidden">{label}</legend>
      <span className="ui-switch__thumb" aria-hidden="true" />
      {options.map((option) => (
        <label key={option.value} className="ui-switch__option">
          <input className="ui-switch__input" type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
          <span className="ui-switch__label">{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
