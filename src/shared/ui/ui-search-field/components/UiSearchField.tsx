import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import '../styles/ui-search-field.scss';
import type { UiSearchFieldProps } from '../interfaces/ui-search-field-props.interface';

/** A search box: magnifier at the start, a clear button at the end once there is text. */
export function UiSearchField({ label, value, onChange, placeholder, clearLabel }: UiSearchFieldProps) {
  return (
    <div className="ui-search">
      <UiIcon name={IconName.Search} className="ui-search__icon" />
      <input className="ui-search__input" type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" className="ui-search__clear" aria-label={clearLabel} onClick={() => onChange('')}>
          <UiIcon name={IconName.Close} />
        </button>
      )}
    </div>
  );
}
