import { useId } from 'react';
import '../styles/ui-date-field.scss';
import type { UiDateFieldProps } from '../interfaces/ui-date-field-props.interface';

/** A date with the browser's own calendar picker; the date is shown in the reader's language and calendar. */
export function UiDateField({ label, value, onChange, min, max, showLabel = true }: UiDateFieldProps) {
  const id = useId();
  return (
    <div className="ui-date">
      <label className={showLabel ? 'ui-date__label' : 'u-visually-hidden'} htmlFor={id}>{label}</label>
      <input id={id} className="ui-date__input" type="date" value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
