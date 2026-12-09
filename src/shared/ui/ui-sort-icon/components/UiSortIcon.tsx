import { cx } from '../../utils/cx.util';
import '../styles/ui-sort-icon.scss';
import type { UiSortIconProps } from '../interfaces/ui-sort-icon-props.interface';

/**
 * Two small arrows, one over the other. Idle: both faint. Sorted: the arrow for that direction is lit
 * and the other fades, with a short nudge when the direction changes.
 */
export function UiSortIcon({ direction }: UiSortIconProps) {
  return (
    <svg className={cx('ui-sort', `ui-sort--${direction}`)} viewBox="0 0 16 20" aria-hidden="true" focusable="false">
      <path className="ui-sort__up" d="M8 2.5 12.5 8h-9z" />
      <path className="ui-sort__down" d="M8 17.5 3.5 12h9z" />
    </svg>
  );
}
