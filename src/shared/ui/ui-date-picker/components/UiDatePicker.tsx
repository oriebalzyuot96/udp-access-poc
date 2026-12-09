import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useDismiss } from '../../hooks/use-dismiss.hook';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import { cx } from '../../utils/cx.util';
import { UiDatePickerView } from '../enums/ui-date-picker-view.enum';
import { addDays, dateFormat, fromIso, monthGrid, outOfRange, toIso } from '../utils/calendar.util';
import '../styles/ui-date-picker.scss';
import type { UiDatePickerProps } from '../interfaces/ui-date-picker-props.interface';

const YEARS_PER_PAGE = 12;
const MONDAY = new Date(2024, 0, 1, 12);

/**
 * Our own date picker (no browser date input), after the mashroo3hub one: a field with a calendar icon
 * and a clear button, and a pop-up calendar. Its title switches to months and then years; arrow keys move
 * by day and week (mirrored in Arabic), Page Up / Down by month, Enter picks, Escape closes.
 */
export function UiDatePicker({ label, value, onChange, labels, locale, min, max, showLabel = true }: UiDatePickerProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const today = toIso(new Date());
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(UiDatePickerView.Day);
  const [focus, setFocus] = useState(value || today);
  const [cursor, setCursor] = useState(() => fromIso(value || today));
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, root, close, trigger);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const formats = useMemo(
    () => ({
      field: dateFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }),
      title: dateFormat(locale, { month: 'long', year: 'numeric' }),
      month: dateFormat(locale, { month: 'short' }),
      // Arabic short day names are the full names; one letter keeps the seven columns tidy.
      weekday: dateFormat(locale, { weekday: locale.startsWith('ar') ? 'narrow' : 'short' }),
      full: dateFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    }),
    [locale],
  );
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => formats.weekday.format(new Date(MONDAY.getFullYear(), 0, 1 + i, 12))), [formats]);
  const days = useMemo(() => monthGrid(year, month), [year, month]);
  const firstYear = year - (year % YEARS_PER_PAGE);

  const show = (): void => {
    const start = value || (outOfRange(today, min, max) ? min || max || today : today);
    setFocus(start);
    setCursor(fromIso(start));
    setView(UiDatePickerView.Day);
    setOpen(true);
  };
  const pick = (iso: string): void => {
    if (outOfRange(iso, min, max)) return;
    onChange(iso);
    setOpen(false);
    trigger.current?.focus();
  };
  const goTo = (iso: string): void => {
    setFocus(iso);
    setCursor(fromIso(iso));
  };
  const step = (by: number): void => {
    if (view === UiDatePickerView.Day) setCursor(new Date(year, month + by, 1, 12));
    else setCursor(new Date(year + by * (view === UiDatePickerView.Year ? YEARS_PER_PAGE : 1), month, 1, 12));
  };

  // Keep keyboard focus on the focused day while the days are showing.
  useEffect(() => {
    if (open && view === UiDatePickerView.Day) grid.current?.querySelector<HTMLButtonElement>(`[data-iso="${focus}"]`)?.focus();
  }, [open, view, focus, cursor]);

  const onGridKey = (event: KeyboardEvent<HTMLDivElement>): void => {
    const rtl = root.current ? getComputedStyle(root.current).direction === 'rtl' : false;
    const side = rtl ? -1 : 1;
    const moves: Record<string, () => string> = {
      ArrowRight: () => addDays(focus, side),
      ArrowLeft: () => addDays(focus, -side),
      ArrowDown: () => addDays(focus, 7),
      ArrowUp: () => addDays(focus, -7),
      PageDown: () => toIso(new Date(fromIso(focus).setMonth(fromIso(focus).getMonth() + 1))),
      PageUp: () => toIso(new Date(fromIso(focus).setMonth(fromIso(focus).getMonth() - 1))),
      Home: () => addDays(focus, -((fromIso(focus).getDay() + 6) % 7)),
      End: () => addDays(focus, 6 - ((fromIso(focus).getDay() + 6) % 7)),
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      goTo(move());
    }
  };

  const title =
    view === UiDatePickerView.Day ? formats.title.format(cursor) : view === UiDatePickerView.Month ? String(year) : `${firstYear} – ${firstYear + YEARS_PER_PAGE - 1}`;

  return (
    <div className={cx('ui-dp', open && 'is-open')} ref={root}>
      <span id={`${id}-label`} className={showLabel ? 'ui-dp__label' : 'u-visually-hidden'}>{label}</span>
      <div className="ui-dp__field">
        <button
          ref={trigger}
          type="button"
          className={cx('ui-dp__trigger', !value && 'is-empty')}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && !open) {
              e.preventDefault();
              show();
            }
          }}
        >
          <UiIcon name={IconName.Calendar} className="ui-dp__icon" />
          <span id={`${id}-value`} className="ui-dp__value">{value ? formats.field.format(fromIso(value)) : labels.placeholder}</span>
          {!value && <UiIcon name={IconName.ChevronDown} className="ui-dp__chevron" />}
        </button>
        {value && (
          <button type="button" className="ui-dp__clear" aria-label={`${labels.clear}: ${label}`} onClick={() => onChange('')}>
            <UiIcon name={IconName.Close} size={UiIconSize.Sm} />
          </button>
        )}
      </div>

      {open && (
        <div className="ui-dp__panel" role="dialog" aria-label={`${labels.calendar}: ${label}`}>
          <header className="ui-dp__nav">
            <button type="button" className="ui-dp__nav-btn" aria-label={labels.previous} onClick={() => step(-1)}>
              <UiIcon name={IconName.ChevronStart} />
            </button>
            {view === UiDatePickerView.Year ? (
              <span className="ui-dp__title is-static" aria-live="polite">{title}</span>
            ) : (
              <button
                type="button"
                className="ui-dp__title"
                aria-live="polite"
                aria-label={`${title}, ${view === UiDatePickerView.Day ? labels.chooseMonth : labels.chooseYear}`}
                onClick={() => setView(view === UiDatePickerView.Day ? UiDatePickerView.Month : UiDatePickerView.Year)}
              >
                {title}
                <UiIcon name={IconName.ChevronDown} size={UiIconSize.Sm} />
              </button>
            )}
            <button type="button" className="ui-dp__nav-btn" aria-label={labels.next} onClick={() => step(1)}>
              <UiIcon name={IconName.ChevronEnd} />
            </button>
          </header>

          {view === UiDatePickerView.Day && (
            <div className="ui-dp__grid" role="group" aria-label={title} ref={grid} onKeyDown={onGridKey}>
              <div className="ui-dp__weekdays" aria-hidden="true">
                {weekdays.map((w) => <span key={w} className="ui-dp__weekday">{w}</span>)}
              </div>
              <div className="ui-dp__days" key={`${year}-${month}`}>
                {days.map((d) => {
                  const disabled = outOfRange(d.iso, min, max);
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      data-iso={d.iso}
                      tabIndex={d.iso === focus ? 0 : -1}
                      disabled={disabled}
                      aria-pressed={d.iso === value}
                      aria-current={d.iso === today ? 'date' : undefined}
                      aria-label={formats.full.format(fromIso(d.iso))}
                      className={cx('ui-dp__day', !d.inMonth && 'is-other', d.iso === today && 'is-today', d.iso === value && 'is-selected')}
                      onClick={() => pick(d.iso)}
                    >
                      {d.day}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {view === UiDatePickerView.Month && (
            <div className="ui-dp__picks">
              {Array.from({ length: 12 }, (_, m) => (
                <button
                  key={m}
                  type="button"
                  className={cx('ui-dp__pick', m === month && 'is-current')}
                  onClick={() => {
                    setCursor(new Date(year, m, 1, 12));
                    setFocus(toIso(new Date(year, m, Math.min(fromIso(focus).getDate(), 28), 12)));
                    setView(UiDatePickerView.Day);
                  }}
                >
                  {formats.month.format(new Date(year, m, 1, 12))}
                </button>
              ))}
            </div>
          )}

          {view === UiDatePickerView.Year && (
            <div className="ui-dp__picks">
              {Array.from({ length: YEARS_PER_PAGE }, (_, i) => firstYear + i).map((y) => (
                <button
                  key={y}
                  type="button"
                  className={cx('ui-dp__pick', y === year && 'is-current')}
                  onClick={() => {
                    setCursor(new Date(y, month, 1, 12));
                    setView(UiDatePickerView.Month);
                  }}
                >
                  {y}
                </button>
              ))}
            </div>
          )}

          <footer className="ui-dp__footer">
            <button type="button" className="ui-dp__quick is-primary" disabled={outOfRange(today, min, max)} onClick={() => pick(today)}>
              {labels.today}
            </button>
            {value && (
              <button
                type="button"
                className="ui-dp__quick"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                  trigger.current?.focus();
                }}
              >
                {labels.clear}
              </button>
            )}
          </footer>
        </div>
      )}
    </div>
  );
}
