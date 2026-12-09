import { UiRadioGroup } from '../../ui-radio-group/components/UiRadioGroup';
import type { UiSelectProps } from '../interfaces/ui-select-props.interface';

/** A choice of one among many, shown as radio buttons (no hidden drop-down), with its label above. */
export function UiSelect({ label, options, value, onChange }: UiSelectProps) {
  return <UiRadioGroup showLabel label={label} options={options} value={value} onChange={onChange} />;
}
