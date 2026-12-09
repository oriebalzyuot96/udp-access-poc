import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import '../styles/ui-filter-chips.scss';
import type { UiFilterChipsProps } from '../interfaces/ui-filter-chips-props.interface';

/** Several chips, any number of them on (toggle buttons). Used to filter by a column's values or tags. */
export function UiFilterChips({ label, options, selected, onToggle }: UiFilterChipsProps) {
  return (
    <div className="ui-chips" role="group" aria-label={label}>
      <span className="ui-chips__label">{label}</span>
      <div className="ui-chips__list">
        {options.map((option) => {
          const on = selected.has(option.value);
          return (
            <button key={option.value} type="button" className="ui-chips__chip" aria-pressed={on} onClick={() => onToggle(option.value)}>
              {on && <UiIcon name={IconName.Check} />}
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
