import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiInlineAlert, UiPageSkeleton, UiSection } from '../../../shared/ui';
import { SaviyntRunKind } from '../enums/saviynt-run-kind.enum';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import { ReconcileCutover } from './ReconcileCutover';
import { ReconcileFindings } from './ReconcileFindings';
import { ReconcileRuns } from './ReconcileRuns';
import { ReconcileSummary } from './ReconcileSummary';

/** The nightly comparison with Saviynt: counts and each difference, in the reader's domains (AS-ASG-03). */
export function ReportReconcileTab({ canExport }: { canExport: boolean }) {
  const { t } = useI18n();
  const saviynt = useSaviynt();
  const { sel } = useAccessStore();
  const scope = useAdminScope();
  if (!saviynt) return <UiPageSkeleton label={t('loader.page')} />;
  const findings = saviynt.findings.filter((f) => { const role = sel.findRole(f.roleId); return !role || scope.inScope(role.domain); });
  return (
    <div className="u-stack">
      <UiInlineAlert>{t('reports.reconcile.note')}</UiInlineAlert>
      <UiSection card icon={IconName.Rotate} title={t('saviynt.recon.title')} lead={t('saviynt.recon.lead')}>
        <ReconcileSummary runs={saviynt.runs} findings={findings} />
      </UiSection>
      <ReconcileCutover domains={saviynt.domains} />
      <ReconcileFindings findings={findings} canExport={canExport} />
      <ReconcileRuns runs={saviynt.runs.filter((r) => r.kind === SaviyntRunKind.Reconcile)} title={t('reports.reconcile.runs')} canExport={canExport} />
    </div>
  );
}
