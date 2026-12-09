import { useMemo, useState } from 'react';
import { nodeText } from '../../utils/node-text.util';
import type { UiTableColumn } from '../interfaces/ui-table-column.interface';
import type { UiTableSort } from '../interfaces/ui-table-sort.interface';
import type { UiTableValueFilter } from '../interfaces/ui-table-value-filter.interface';

/** A column with 2 to this many different values is offered as a "filter by value" group (tags, statuses). */
const MAX_VALUE_FILTER = 8;
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const norm = (text: string): string => text.toLocaleLowerCase().normalize('NFKD').replace(/[ً-ٰٟ]/g, '');

/**
 * Everything the reader can do to the rows: search all columns (tags and badges included), narrow by
 * one column's text, narrow by a column's values, and sort. Filters combine with AND; the chosen
 * values of one column combine with OR.
 */
export function useTableQuery<T>(rows: T[], columns: UiTableColumn<T>[]) {
  const [search, setSearch] = useState('');
  const [columnText, setColumnText] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Record<string, ReadonlySet<string>>>({});
  const [sort, setSort] = useState<UiTableSort | null>(null);

  // The text each cell shows, worked out once per rows / columns change.
  const texts = useMemo(() => rows.map((row) => Object.fromEntries(columns.map((c) => [c.id, nodeText(c.cell(row)).trim()]))), [rows, columns]);

  const valueFilters = useMemo<UiTableValueFilter[]>(
    () =>
      columns.slice(1).flatMap((c) => {
        const distinct = [...new Set(texts.map((t) => t[c.id] ?? '').filter(Boolean))].sort(collator.compare);
        return distinct.length >= 2 && distinct.length <= MAX_VALUE_FILTER ? [{ columnId: c.id, header: c.header, values: distinct }] : [];
      }),
    [columns, texts],
  );

  const result = useMemo(() => {
    const q = norm(search.trim());
    const entries = rows.map((row, i) => ({ row, text: texts[i] ?? {} }));
    const kept = entries.filter(({ text }) => {
      if (q && !columns.some((c) => norm(text[c.id] ?? '').includes(q))) return false;
      for (const [id, typed] of Object.entries(columnText)) {
        if (typed.trim() && !norm(text[id] ?? '').includes(norm(typed.trim()))) return false;
      }
      for (const [id, chosen] of Object.entries(values)) {
        if (chosen.size > 0 && !chosen.has(text[id] ?? '')) return false;
      }
      return true;
    });
    const col = sort && columns.find((c) => c.id === sort.id);
    if (!sort || !col) return kept.map((e) => e.row);
    const key = ({ row, text }: { row: T; text: Record<string, string> }): string | number => col.sortValue?.(row) ?? text[col.id] ?? '';
    const ordered = [...kept].sort((a, b) => {
      const x = key(a);
      const y = key(b);
      return typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y));
    });
    return (sort.desc ? ordered.reverse() : ordered).map((e) => e.row);
  }, [rows, texts, columns, search, columnText, values, sort]);

  const setText = (id: string, text: string): void => setColumnText((c) => ({ ...c, [id]: text }));
  const toggleValue = (id: string, value: string): void =>
    setValues((all) => {
      const next = new Set(all[id] ?? []);
      if (!next.delete(value)) next.add(value);
      return { ...all, [id]: next };
    });
  const pick = (id: string): void => setSort((s) => (s?.id !== id ? { id, desc: false } : s.desc ? null : { id, desc: true }));
  const clear = (): void => {
    setSearch('');
    setColumnText({});
    setValues({});
  };
  const advancedCount = Object.values(columnText).filter((t) => t.trim()).length + Object.values(values).filter((s) => s.size > 0).length;

  return { search, setSearch, columnText, setText, values, toggleValue, valueFilters, sort, pick, clear, advancedCount, filtered: search.trim() !== '' || advancedCount > 0, result };
}
