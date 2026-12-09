import { useId } from 'react';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import '../styles/ui-dropdown.scss';
import type { UiDropdownProps } from '../interfaces/ui-dropdown-props.interface';

/**
 * A drop-down list: the browser's own select (keyboard, screen readers and phones all work), dressed like
 * the other fields. For a short choice that should stay visible, use UiSelect (radio buttons).
 */
export function UiDropdown({ label, options, value, onChange, emptyLabel, showLabel = true }: UiDropdownProps) {
  const id = useId();
  return (
    <div className="ui-dropdown">
      <label className={showLabel ? 'ui-dropdown__label' : 'u-visually-hidden'} htmlFor={id}>{label}</label>
      <div className="ui-dropdown__control">
        <select id={id} className="ui-dropdown__select" value={value} onChange={(e) => onChange(e.target.value)}>
          {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <UiIcon name={IconName.ChevronDown} className="ui-dropdown__chevron" />
      </div>
    </div>
  );
}
