import { UiRadioGroup } from '../../ui-radio-group/components/UiRadioGroup';
import { UiRadioLayout } from '../../ui-radio-group/enums/ui-radio-layout.enum';
import type { UiSegmentedProps } from '../interfaces/ui-segmented-props.interface';

/** A short choice of one: radio buttons side by side. */
export function UiSegmented<T extends string>({ label, options, value, onChange, disabled = false }: UiSegmentedProps<T>) {
  return <UiRadioGroup label={label} options={options} value={value} onChange={onChange} layout={UiRadioLayout.Inline} disabled={disabled} />;
}
