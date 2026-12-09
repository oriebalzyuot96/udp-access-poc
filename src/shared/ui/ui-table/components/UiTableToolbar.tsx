import { useId, useState } from 'react';
import { UiFilterChips } from '../../ui-filter-chips/components/UiFilterChips';
import { UiButton } from '../../ui-button/components/UiButton';
import { UiButtonVariant } from '../../ui-button/enums/ui-button-variant.enum';
import { UiButtonSize } from '../../ui-button/enums/ui-button-size.enum';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiSearchField } from '../../ui-search-field/components/UiSearchField';
import { UiSwitch } from '../../ui-switch/components/UiSwitch';
import { UiTableView } from '../enums/ui-table-view.enum';
import { UiColumnPicker } from './UiColumnPicker';
import type { UiTableToolbarProps } from '../interfaces/ui-table-toolbar-props.interface';

const EMPTY: ReadonlySet<string> = new Set();

/** Search, advanced filters (per column and per value), the column picker and the table / cards switch. */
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
            {p.columns.map((c) => (
              <div key={c.id} className="ui-toolbar__field">
                <span aria-hidden="true">{c.header}</span>
                <UiSearchField label={c.header} placeholder={labels.byColumn} clearLabel={labels.clearSearch} value={p.columnText[c.id] ?? ''} onChange={(v) => p.onColumnText(c.id, v)} />
              </div>
            ))}
          </div>
          {p.valueFilters.map((f) => (
            <UiFilterChips key={f.columnId} label={`${labels.byValue}: ${f.header}`} options={f.values.map((v) => ({ value: v, label: v }))} selected={p.values[f.columnId] ?? EMPTY} onToggle={(v) => p.onToggleValue(f.columnId, v)} />
          ))}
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
