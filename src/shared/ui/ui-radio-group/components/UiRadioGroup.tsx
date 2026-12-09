import { useId } from 'react';
import { cx } from '../../utils/cx.util';
import { UiRadioLayout } from '../enums/ui-radio-layout.enum';
import '../styles/ui-radio-group.scss';
import type { UiRadioGroupProps } from '../interfaces/ui-radio-group-props.interface';

/**
 * Real radio buttons with a visible dot. Native inputs, so Tab reaches the chosen one and the arrow keys
 * move and choose (mirrored in Arabic by the browser).
 */
export function UiRadioGroup<T extends string>({ label, showLabel = false, options, value, onChange, layout = UiRadioLayout.List, disabled = false }: UiRadioGroupProps<T>) {
  const name = useId();
  return (
    <fieldset className={cx('ui-radios', `ui-radios--${layout}`)} disabled={disabled}>
      <legend className={showLabel ? 'ui-radios__legend' : 'u-visually-hidden'}>{label}</legend>
      <div className="ui-radios__options">
        {options.map((option) => (
          <label key={option.value} className={cx('ui-radio', option.value === value && 'is-checked')}>
            <input className="ui-radio__input" type="radio" name={name} value={option.value} checked={option.value === value} onChange={() => onChange(option.value)} />
            <span className="ui-radio__dot" aria-hidden="true" />
            <span className="ui-radio__text">
              <span className="ui-radio__label">{option.label}</span>
              {option.hint && <span className="ui-radio__hint">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
