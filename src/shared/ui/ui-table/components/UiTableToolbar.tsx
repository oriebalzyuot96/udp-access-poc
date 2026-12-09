import { useId, useState } from 'react';
import { UiDatePicker } from '../../ui-date-picker/components/UiDatePicker';
import { UiDropdown } from '../../ui-dropdown/components/UiDropdown';
import { UiButton } from '../../ui-button/components/UiButton';
import { UiButtonVariant } from '../../ui-button/enums/ui-button-variant.enum';
import { UiButtonSize } from '../../ui-button/enums/ui-button-size.enum';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiSearchField } from '../../ui-search-field/components/UiSearchField';
import { UiSwitch } from '../../ui-switch/components/UiSwitch';
import { UiTableFilterKind } from '../enums/ui-table-filter-kind.enum';
import { UiTableView } from '../enums/ui-table-view.enum';
import { UiColumnPicker } from './UiColumnPicker';
import type { UiTableToolbarProps } from '../interfaces/ui-table-toolbar-props.interface';

const NO_RANGE = { from: '', to: '' };

/** Search, advanced filters (one per column: date range, drop-down or text), the column picker and the table / cards switch. */
export function UiTableToolbar<T>(p: UiTableToolbarProps<T>) {
  const { labels } = p;
  const panelId = useId();
  const [advanced, setAdvanced] = useState(false);
  return (
    <div className="ui-toolbar">
      <div className="ui-toolbar__row">
        <div className="ui-toolbar__search"><UiSearchField label={labels.search} placeholder={labels.searchPlaceholder} clearLabel={labels.clearSearch} value={p.search} onChange={p.onSearch} /></div>
        <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Filter} iconEnd={IconName.ChevronDown} className="ui-toolbar__button" aria-expanded={advanced} aria-controls={panelId} onClick={() => setAdvanced((a) => !a)}>
          {labels.advanced}
          {p.advancedCount > 0 && <span className="ui-toolbar__count">{p.advancedCount}</span>}
        </UiButton>
        {p.onExport && <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Download} className="ui-toolbar__button" onClick={p.onExport}>{labels.export}</UiButton>}
        {p.showColumnPicker && <UiColumnPicker label={labels.columns} hint={labels.columnsHint} columns={p.columns} hidden={p.hidden} onToggle={p.onToggleColumn} />}
        {p.onViewChange && (
          <div className="ui-toolbar__switch">
            <UiSwitch label={labels.group} value={p.view} onChange={p.onViewChange} options={[{ value: UiTableView.Table, label: labels.table }, { value: UiTableView.Cards, label: labels.cards }]} />
          </div>
        )}
      </div>

      {advanced && (
        <div id={panelId} className="ui-toolbar__panel">
          <div className="ui-toolbar__fields">
            {p.filters.map((f) => {
              if (f.kind === UiTableFilterKind.Date) {
                const range = p.dates[f.columnId] ?? NO_RANGE;
                return (
                  <fieldset key={f.columnId} className="ui-toolbar__field ui-toolbar__field--range">
                    <legend>{f.header}</legend>
                    <div className="ui-toolbar__range">
                      <UiDatePicker label={`${f.header}: ${labels.from}`} showLabel={false} labels={{ ...labels.date, placeholder: labels.from }} locale={labels.locale} value={range.from} max={range.to || undefined} onChange={(from) => p.onDate(f.columnId, { ...range, from })} />
                      <span aria-hidden="true" className="ui-toolbar__dash">–</span>
                      <UiDatePicker label={`${f.header}: ${labels.to}`} showLabel={false} labels={{ ...labels.date, placeholder: labels.to }} locale={labels.locale} value={range.to} min={range.from || undefined} onChange={(to) => p.onDate(f.columnId, { ...range, to })} />
                    </div>
                  </fieldset>
                );
              }
              if (f.kind === UiTableFilterKind.Choice) {
                return (
                  <div key={f.columnId} className="ui-toolbar__field">
                    <UiDropdown label={f.header} emptyLabel={labels.all} value={p.choices[f.columnId] ?? ''} options={f.values.map((v) => ({ value: v, label: v }))} onChange={(v) => p.onChoice(f.columnId, v)} />
                  </div>
                );
              }
              return (
                <div key={f.columnId} className="ui-toolbar__field">
                  <span aria-hidden="true">{f.header}</span>
                  <UiSearchField label={f.header} placeholder={labels.byColumn} clearLabel={labels.clearSearch} value={p.columnText[f.columnId] ?? ''} onChange={(v) => p.onColumnText(f.columnId, v)} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="ui-toolbar__status" role="status">
        <span>{labels.results.replace('{shown}', String(p.shown)).replace('{total}', String(p.total))}</span>
        {p.filtered && (
          <UiButton variant={UiButtonVariant.Ghost} size={UiButtonSize.Sm} icon={IconName.Rotate} className="ui-toolbar__reset" onClick={p.onClear}>
            {labels.clearFilters}
          </UiButton>
        )}
      </p>
    </div>
  );
}
