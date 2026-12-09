import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiStatGrid } from '../../../shared/ui';
import { SaviyntFindingKind } from '../enums/saviynt-finding-kind.enum';
import { SaviyntRunKind } from '../enums/saviynt-run-kind.enum';
import type { SaviyntFinding } from '../interfaces/saviynt-finding.interface';
import type { SaviyntRun } from '../interfaces/saviynt-run.interface';

/** The counts of the last nightly reconciliation: compared, matching, suspended, restored and updated (AS-ASG-03). */
export function ReconcileSummary({ runs, findings }: { runs: SaviyntRun[]; findings: SaviyntFinding[] }) {
  const { t, formatDateTime } = useI18n();
  const last = runs.find((r) => r.kind === SaviyntRunKind.Reconcile);
  const count = (kind: SaviyntFindingKind): number => findings.filter((f) => f.kind === kind).length;
  const compared = last?.received ?? 0;
  return (
    <>
      {last && <p className="u-muted">{t('saviynt.recon.lastRun', { date: formatDateTime(last.at) })}</p>}
      <UiStatGrid
        label={t('saviynt.recon.counts')}
        items={[
          { id: 'compared', value: compared, label: t('saviynt.recon.compared') },
          { id: 'matched', value: Math.max(0, compared - findings.length), label: t('saviynt.recon.matched') },
          { id: 'suspended', value: count(SaviyntFindingKind.NotInSaviynt), label: t('saviynt.recon.suspended') },
          { id: 'restored', value: count(SaviyntFindingKind.Added), label: t('saviynt.recon.restored') },
          { id: 'updated', value: count(SaviyntFindingKind.EndDateChanged), label: t('saviynt.recon.updated') },
        ]}
      />
    </>
  );
}
