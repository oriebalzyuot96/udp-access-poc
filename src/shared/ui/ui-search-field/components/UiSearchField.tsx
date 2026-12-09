import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIconButton } from '../../ui-button/components/UiIconButton';
import { UiButtonSize } from '../../ui-button/enums/ui-button-size.enum';
import '../styles/ui-search-field.scss';
import type { UiSearchFieldProps } from '../interfaces/ui-search-field-props.interface';

/** A search box: magnifier at the start, a clear button at the end once there is text. */
export function UiSearchField({ label, value, onChange, placeholder, clearLabel }: UiSearchFieldProps) {
  return (
    <div className="ui-search">
      <UiIcon name={IconName.Search} className="ui-search__icon" />
      <input className="ui-search__input" type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <UiIconButton icon={IconName.Close} label={clearLabel} size={UiButtonSize.Sm} className="ui-search__clear" onClick={() => onChange('')} />
      )}
    </div>
  );
}
