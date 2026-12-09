import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiSection, UiTone } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { RECONCILE_RUN_KIND } from '../constants/reconcile-labels.constants';
import type { SaviyntRun } from '../interfaces/saviynt-run.interface';

/** The connector's runs: syncs, nightly reconciliations and birthright publications. */
export function ReconcileRuns({ runs, title, canExport = true }: { runs: SaviyntRun[]; title: string; canExport?: boolean }) {
  const { t, formatDateTime } = useI18n();
  return (
    <UiSection title={title} icon={IconName.Clock}>
      <DataTable<SaviyntRun>
        caption={title}
        rows={runs}
        rowKey={(r) => r.id}
        exportName={canExport ? title : null}
        columns={[
          { id: 'at', header: t('saviynt.run.at'), rowHeader: true, dateValue: (r) => r.at, sortValue: (r) => r.at, cell: (r) => formatDateTime(r.at) },
          { id: 'kind', primary: true, header: t('saviynt.run.kind'), cell: (r) => t(RECONCILE_RUN_KIND[r.kind]) },
          { id: 'received', header: t('saviynt.run.received'), sortValue: (r) => r.received, cell: (r) => r.received },
          { id: 'changed', header: t('saviynt.run.changed'), sortValue: (r) => r.changed, cell: (r) => r.changed },
          { id: 'result', header: t('saviynt.run.result'), cell: (r) => <UiBadge tone={r.ok ? UiTone.Success : UiTone.Danger}>{t(r.ok ? 'saviynt.run.ok' : 'saviynt.run.failed')}</UiBadge> },
        ]}
      />
    </UiSection>
  );
}
