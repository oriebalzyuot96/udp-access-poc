import { useMemo, useState } from 'react';
import { nodeText } from '../../utils/node-text.util';
import { UiTableFilterKind } from '../enums/ui-table-filter-kind.enum';
import type { UiTableColumn } from '../interfaces/ui-table-column.interface';
import type { UiTableDateRange } from '../interfaces/ui-table-date-range.interface';
import type { UiTableFilter } from '../interfaces/ui-table-filter.interface';
import type { UiTableSort } from '../interfaces/ui-table-sort.interface';

/** A column with 2 to this many different values gets a drop-down (tags, statuses, small counts). */
const MAX_CHOICES = 8;
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const norm = (text: string): string => text.toLocaleLowerCase().normalize('NFKD').replace(/[ً-ٰٟ]/g, '');
const day = (iso: string | null | undefined): string => (iso ? iso.slice(0, 10) : '');
const rangeSet = (r: UiTableDateRange | undefined): boolean => !!r && (r.from !== '' || r.to !== '');

/**
 * Everything the reader can do to the rows: search all columns (tags and badges included), then one
 * filter per column that suits it (a date range, a drop-down of its values, or text), and sort.
 * Filters combine with AND.
 */
export function useTableQuery<T>(rows: T[], columns: UiTableColumn<T>[]) {
  const [search, setSearch] = useState('');
  const [columnText, setColumnText] = useState<Record<string, string>>({});
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [dates, setDates] = useState<Record<string, UiTableDateRange>>({});
  const [sort, setSort] = useState<UiTableSort | null>(null);

  // The text each cell shows, worked out once per rows / columns change.
  const texts = useMemo(() => rows.map((row) => Object.fromEntries(columns.map((c) => [c.id, nodeText(c.cell(row)).trim()]))), [rows, columns]);

  const filters = useMemo<UiTableFilter[]>(
    () =>
      columns.flatMap((c, i): UiTableFilter[] => {
        if (c.dateValue) return [{ columnId: c.id, header: c.header, kind: UiTableFilterKind.Date, values: [] }];
        const distinct = [...new Set(texts.map((t) => t[c.id] ?? '').filter(Boolean))].sort(collator.compare);
        // One value only: there is nothing to narrow.
        if (distinct.length < 2) return [];
        const choice = i > 0 && distinct.length >= 2 && distinct.length <= MAX_CHOICES;
        return [{ columnId: c.id, header: c.header, kind: choice ? UiTableFilterKind.Choice : UiTableFilterKind.Text, values: choice ? distinct : [] }];
      }),
    [columns, texts],
  );

  const result = useMemo(() => {
    const q = norm(search.trim());
    const entries = rows.map((row, i) => ({ row, text: texts[i] ?? {} }));
    const kept = entries.filter(({ row, text }) => {
      if (q && !columns.some((c) => norm(text[c.id] ?? '').includes(q))) return false;
      for (const [id, typed] of Object.entries(columnText)) {
        if (typed.trim() && !norm(text[id] ?? '').includes(norm(typed.trim()))) return false;
      }
      for (const [id, chosen] of Object.entries(choices)) {
        if (chosen && (text[id] ?? '') !== chosen) return false;
      }
      for (const [id, range] of Object.entries(dates)) {
        if (!rangeSet(range)) continue;
        const d = day(columns.find((c) => c.id === id)?.dateValue?.(row));
        if (!d || (range.from && d < range.from) || (range.to && d > range.to)) return false;
      }
      return true;
    });
    const col = sort && columns.find((c) => c.id === sort.id);
    if (!sort || !col) return kept.map((e) => e.row);
    const key = ({ row, text }: { row: T; text: Record<string, string> }): string | number => col.sortValue?.(row) ?? col.dateValue?.(row) ?? text[col.id] ?? '';
    const ordered = [...kept].sort((a, b) => {
      const x = key(a);
      const y = key(b);
      return typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y));
    });
    return (sort.desc ? ordered.reverse() : ordered).map((e) => e.row);
  }, [rows, texts, columns, search, columnText, choices, dates, sort]);

  const setText = (id: string, text: string): void => setColumnText((c) => ({ ...c, [id]: text }));
  const setChoice = (id: string, value: string): void => setChoices((c) => ({ ...c, [id]: value }));
  const setDate = (id: string, range: UiTableDateRange): void => setDates((d) => ({ ...d, [id]: range }));
  const pick = (id: string): void => setSort((s) => (s?.id !== id ? { id, desc: false } : s.desc ? null : { id, desc: true }));
  const clear = (): void => {
    setSearch('');
    setColumnText({});
    setChoices({});
    setDates({});
  };
  const advancedCount =
    Object.values(columnText).filter((t) => t.trim()).length + Object.values(choices).filter(Boolean).length + Object.values(dates).filter(rangeSet).length;

  return { search, setSearch, columnText, setText, choices, setChoice, dates, setDate, filters, sort, pick, clear, advancedCount, filtered: search.trim() !== '' || advancedCount > 0, result };
}
