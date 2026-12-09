import { useMemo, useState } from 'react';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { nodeText } from '../../utils/node-text.util';
import { UiRadioGroup } from '../../ui-radio-group/components/UiRadioGroup';
import { UiRadioLayout } from '../../ui-radio-group/enums/ui-radio-layout.enum';
import { UiColumnPicker } from './UiColumnPicker';
import { UiTableView } from '../enums/ui-table-view.enum';
import '../styles/ui-table.scss';
import type { UiTableProps } from '../interfaces/ui-table-props.interface';

/**
 * Rows as a table (scrolls inside its own box on small screens) or as cards, one per row: the first
 * column is the card's title and the others are label / value pairs. The caption is for screen readers.
 */
export function UiTable<T>({ caption, columns, rows, rowKey, view = UiTableView.Table, onViewChange, viewLabels }: UiTableProps<T>) {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string): void => setHidden((h) => { const next = new Set(h); if (!next.delete(id)) next.add(id); return next; });
  const [sort, setSort] = useState<{ id: string; desc: boolean } | null>(null);
  const pick = (id: string): void => setSort((s) => (s?.id !== id ? { id, desc: false } : s.desc ? null : { id, desc: true }));
  const sorted = useMemo(() => {
    const col = sort && columns.find((c) => c.id === sort.id);
    if (!sort || !col) return rows;
    const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
    const key = (row: T): string | number => col.sortValue?.(row) ?? nodeText(col.cell(row));
    const out = [...rows].sort((a, b) => {
      const x = key(a);
      const y = key(b);
      return typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y));
    });
    return sort.desc ? out.reverse() : out;
  }, [rows, columns, sort]);
  const sortable = (c: { unsortable?: boolean }): boolean => c.unsortable !== true;
  const optional = columns.some((c, i) => i > 0 && c.primary !== true);
  const visible = columns.filter((c, i) => i === 0 || c.primary === true || !hidden.has(c.id));
  const [title, ...rest] = visible;
  const cards = view === UiTableView.Cards && title !== undefined;
  return (
    <div className="ui-table-wrap">
      {viewLabels && (onViewChange || optional) && (
        <div className="ui-table-wrap__tools">
          {optional && <UiColumnPicker label={viewLabels.columns} hint={viewLabels.columnsHint} columns={columns} hidden={hidden} onToggle={toggle} />}
          {onViewChange && (
            <div className="ui-table-wrap__switch">
              <UiRadioGroup
                label={viewLabels.group}
                layout={UiRadioLayout.Inline}
                value={view}
                onChange={onViewChange}
                options={[{ value: UiTableView.Table, label: viewLabels.table }, { value: UiTableView.Cards, label: viewLabels.cards }]}
              />
            </div>
          )}
        </div>
      )}
      {cards && viewLabels && (
        <div className="ui-sortbar" role="group" aria-label={viewLabels.sortBy}>
          <span className="ui-sortbar__label">{viewLabels.sortBy}</span>
          {visible.filter(sortable).map((c) => (
            <button key={c.id} type="button" className="ui-sortbar__chip" aria-pressed={sort?.id === c.id} onClick={() => pick(c.id)}>
              {c.header}
              {sort?.id === c.id && <span className="u-visually-hidden">{sort.desc ? viewLabels.descending : viewLabels.ascending}</span>}
              {sort?.id === c.id && <UiIcon name={IconName.ChevronDown} className={sort.desc ? 'is-desc' : 'is-asc'} />}
            </button>
          ))}
        </div>
      )}
      {cards ? (
        <ul className="ui-cards" aria-label={caption}>
          {sorted.map((row) => (
            <li key={rowKey(row)} className="ui-cards__card">
              <h3 className="ui-cards__title">{title.cell(row)}</h3>
              <dl className="ui-cards__list">
                {rest.map((c) => (
                  <div key={c.id} className="ui-cards__item">
                    <dt>{c.header}</dt>
                    <dd>{c.cell(row)}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <div className="ui-table" role="region" aria-label={caption} tabIndex={0}>
          <table className="ui-table__table">
            <caption className="u-visually-hidden">{caption}</caption>
            <thead>
              <tr>
                {visible.map((c) => (
                  <th key={c.id} scope="col" aria-sort={sort?.id === c.id ? (sort.desc ? 'descending' : 'ascending') : undefined}>
                    {sortable(c) && viewLabels ? (
                      <button type="button" className="ui-table__sort" onClick={() => pick(c.id)}>
                        {c.header}
                        <UiIcon name={IconName.ChevronDown} className={sort?.id === c.id ? (sort.desc ? 'is-desc' : 'is-asc') : 'is-idle'} />
                      </button>
                    ) : c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={rowKey(row)}>
                  {visible.map((c) => (c.rowHeader ? <th key={c.id} scope="row">{c.cell(row)}</th> : <td key={c.id}>{c.cell(row)}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
