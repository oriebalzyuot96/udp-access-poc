import '../styles/ui-stat.scss';
import type { UiStatItem } from '../interfaces/ui-stat-item.interface';

/** A row of figures. Each figure is read with its label. */
export function UiStatGrid({ items, label }: { items: UiStatItem[]; label: string }) {
  return (
    <ul className="ui-stat-grid" aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className="ui-stat">
          <span className="ui-stat__value">{item.value}</span>
          <span className="ui-stat__label">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
