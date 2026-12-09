import { useState } from 'react';
import { StorageKey } from '../../../core/appearance/enums/storage-key.enum';
import { storage } from '../../../core/appearance/services/storage.service';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { useExportGuard } from '../hooks/use-export-guard.hook';
import { UiTable, UiTableView, type UiTableColumn, type UiTableViewLabels } from '../../../shared/ui';

// One row per label the table needs: its field, and the text key that fills it.
const LABELS: [keyof UiTableViewLabels, TranslationKey][] = [
  ['group', 'view.group'], ['table', 'view.table'], ['cards', 'view.cards'], ['columns', 'view.columns'], ['columnsHint', 'view.columnsHint'],
  ['sortBy', 'view.sortBy'], ['ascending', 'view.ascending'], ['descending', 'view.descending'], ['search', 'view.search'],
  ['searchPlaceholder', 'view.searchPlaceholder'], ['clearSearch', 'view.clearSearch'], ['advanced', 'view.advanced'], ['byColumn', 'view.byColumn'],
  ['all', 'view.all'], ['from', 'view.from'], ['to', 'view.to'], ['clearFilters', 'view.clearFilters'], ['export', 'view.export'], ['results', 'view.results'], ['noResults', 'view.noResults'],
];

interface DataTableProps<T> {
  caption: string;
  columns: UiTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** The CSV file name for Export. Every list can be exported (SRS-SS-AUTHZ B.6); defaults to the caption. Pass null to hide Export. */
  exportName?: string | null;
}

/** The table every signed-in page uses: the reader picks table or cards once, and it is kept. */
export function DataTable<T>(props: DataTableProps<T>) {
  const { t, lang } = useI18n();
  const [view, setView] = useState<UiTableView>(() => (storage.read<UiTableView>(StorageKey.TableView) === UiTableView.Cards ? UiTableView.Cards : UiTableView.Table));
  const change = (next: UiTableView): void => {
    setView(next);
    storage.write(StorageKey.TableView, next);
  };
  const labels = {
    ...Object.fromEntries(LABELS.map(([field, key]) => [field, t(key)])),
    locale: lang,
    date: {
      placeholder: t('date.placeholder'), calendar: t('date.calendar'), previous: t('date.previous'), next: t('date.next'),
      chooseMonth: t('date.chooseMonth'), chooseYear: t('date.chooseYear'), today: t('date.today'), clear: t('date.clear'),
    },
  } as unknown as UiTableViewLabels;
  const { exportName, ...rest } = props;
  const name = exportName === null ? undefined : (exportName ?? props.caption);
  const guard = useExportGuard(name ?? props.caption);
  return <UiTable<T> {...rest} exportName={name} exportGuard={guard} view={view} onViewChange={change} viewLabels={labels} />;
}
