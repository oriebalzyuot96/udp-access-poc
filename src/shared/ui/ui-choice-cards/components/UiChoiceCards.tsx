import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx.util';
import { rovingStep } from '../../utils/roving-step.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import '../styles/ui-choice-cards.scss';
import type { UiChoiceCardsProps } from '../interfaces/ui-choice-cards-props.interface';

/** A radio group drawn as picture cards: themes, dark surfaces, contrast modes. */
export function UiChoiceCards<T extends string>({ label, options, value, onChange, columns = 3 }: UiChoiceCardsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const checkedIndex = options.findIndex((o) => o.value === value);
  const tabStop = checkedIndex === -1 ? 0 : checkedIndex;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const next = rovingStep(event, tabStop, options.length);
    const option = next === null ? undefined : options[next];
    if (next === null || !option) return;
    event.preventDefault();
    onChange(option.value);
    refs.current[next]?.focus();
  };

  return (
    <div className="ui-choice-cards" role="radiogroup" aria-label={label} onKeyDown={onKeyDown} style={{ '--choice-columns': columns } as CSSProperties}>
      {options.map((option, i) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={i === tabStop ? 0 : -1}
            className={cx('ui-choice-card', checked && 'is-checked')}
            onClick={() => onChange(option.value)}
          >
            {option.art && <span className="ui-choice-card__art" aria-hidden="true">{option.art}</span>}
            <span className="ui-choice-card__text">
              <span className="ui-choice-card__label">{option.label}</span>
              {option.hint && <span className="ui-choice-card__hint">{option.hint}</span>}
            </span>
            <span className="ui-choice-card__check" aria-hidden="true">
              <UiIcon name={IconName.Check} size={UiIconSize.Sm} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
