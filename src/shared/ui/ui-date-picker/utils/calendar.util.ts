import type { CalendarDay } from '../interfaces/calendar-day.interface';

const pad = (n: number): string => String(n).padStart(2, '0');

/** A local date as yyyy-mm-dd. */
export const toIso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** yyyy-mm-dd as a local date at noon (no time-zone slips at midnight). */
export const fromIso = (iso: string): Date => {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

export const addDays = (iso: string, days: number): string => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
};

/** Six weeks from the Monday on or before the 1st, so every month has the same height. */
export function monthGrid(year: number, month: number): CalendarDay[] {
  const first = new Date(year, month, 1, 12);
  const start = new Date(first);
  start.setDate(1 - ((first.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return { iso: toIso(d), day: d.getDate(), inMonth: d.getMonth() === month };
  });
}

/** Outside [min, max]? Both ends optional and inclusive. */
export const outOfRange = (iso: string, min?: string, max?: string): boolean => (!!min && iso < min) || (!!max && iso > max);

/** Latin digits on Arabic pages too, as everywhere else in the app. */
export const dateFormat = (locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(`${locale}-u-ca-gregory-nu-latn`, options);
