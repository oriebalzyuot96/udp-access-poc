import '../styles/ui-key-value.scss';
import type { UiKeyValueItem } from '../interfaces/ui-key-value-item.interface';

export function UiKeyValue({ items }: { items: UiKeyValueItem[] }) {
  return (
    <dl className="ui-kv">
      {items.map((item) => (
        <div key={item.id} className="ui-kv__row">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
