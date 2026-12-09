import { cx } from '../../utils/cx.util';
import '../styles/ui-checkbox.scss';
import type { UiCheckboxProps } from '../interfaces/ui-checkbox-props.interface';

/** A compact checkbox row: the whole row is the target. For a large choice card use UiCheckboxCard. */
export function UiCheckbox({ label, checked, onChange, disabled, end, className }: UiCheckboxProps) {
  return (
    <label className={cx('ui-checkbox', disabled && 'is-disabled', className)}>
      <input className="ui-checkbox__input" type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="ui-checkbox__label">{label}</span>
      {end && <span className="ui-checkbox__end">{end}</span>}
    </label>
  );
}
