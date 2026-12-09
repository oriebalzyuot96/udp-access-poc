import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { UiTreeSelectLabels } from '../../../shared/ui';

/** The texts of every UiTreeSelect, in the current language. */
export function useTreeLabels(): UiTreeSelectLabels {
  const { t, formatNumber } = useI18n();
  return {
    search: t('tree.search'),
    clearSearch: t('tree.clearSearch'),
    expandAll: t('tree.expandAll'),
    collapseAll: t('tree.collapseAll'),
    selectAll: t('tree.selectAll'),
    clear: t('tree.clear'),
    noMatch: t('tree.noMatch'),
    selected: (count, total) => t('tree.selected', { count: formatNumber(count), total: formatNumber(total) }),
    expand: t('tree.expand'),
    collapse: t('tree.collapse'),
  };
}
