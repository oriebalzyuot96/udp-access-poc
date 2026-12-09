import { useState } from 'react';
import { StorageKey } from '../../../core/appearance/enums/storage-key.enum';
import { storage } from '../../../core/appearance/services/storage.service';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiTable, UiTableView, type UiTableColumn } from '../../../shared/ui';

interface DataTableProps<T> {
  caption: string;
  columns: UiTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}

/** The table every signed-in page uses: the reader picks table or cards once, and it is kept. */
export function DataTable<T>(props: DataTableProps<T>) {
  const { t } = useI18n();
  const [view, setView] = useState<UiTableView>(() => (storage.read<UiTableView>(StorageKey.TableView) === UiTableView.Cards ? UiTableView.Cards : UiTableView.Table));
  const change = (next: UiTableView): void => {
    setView(next);
    storage.write(StorageKey.TableView, next);
  };
  return <UiTable<T> {...props} view={view} onViewChange={change} viewLabels={{ group: t('view.group'), table: t('view.table'), cards: t('view.cards'), columns: t('view.columns'), columnsHint: t('view.columnsHint'), sortBy: t('view.sortBy'), ascending: t('view.ascending'), descending: t('view.descending') }} />;
}
