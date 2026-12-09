import { Link } from 'react-router';
import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import '../styles/ui-row-list.scss';
import type { UiRowListProps } from '../interfaces/ui-row-list-props.interface';

/** A list of rows. A row with `to` has its title as the link, so each row is one tab stop. */
export function UiRowList({ rows, live, label }: UiRowListProps) {
  return (
    <ul className="ui-rows" aria-live={live ? 'polite' : undefined} aria-label={label}>
      {rows.map((row) => (
        <li key={row.id} className={cx('ui-row', row.to && 'ui-row--link')}>
          {row.icon && <UiIcon name={row.icon} />}
          {row.start}
          <div className="ui-row__main">
            {row.to ? <Link to={row.to} className="ui-row__title">{row.title}</Link> : <span className="ui-row__title">{row.title}</span>}
            {row.meta && <span className="ui-row__meta">{row.meta}</span>}
          </div>
          {row.end && <div className="ui-row__end">{row.end}</div>}
        </li>
      ))}
    </ul>
  );
}
