import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiButton, UiButtonVariant, UiInlineAlert, UiPageSkeleton, UiSection } from '../../../shared/ui';
import { SaviyntRunKind } from '../enums/saviynt-run-kind.enum';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import { ReconcileFindings } from './ReconcileFindings';
import { ReconcileRuns } from './ReconcileRuns';
import { ReconcileSummary } from './ReconcileSummary';

/** The nightly comparison with Saviynt: counts and each difference, in the reader's domains (AS-ASG-03). */
export function ReportReconcileTab({ canExport }: { canExport: boolean }) {
  const { t } = useI18n();
  const saviynt = useSaviynt();
  const { sel } = useAccessStore();
  const scope = useAdminScope();
  const { can } = usePermission();
  if (!saviynt) return <UiPageSkeleton label={t('loader.page')} />;
  const findings = saviynt.findings.filter((f) => { const role = sel.findRole(f.roleId); return !role || scope.inScope(role.domain); });
  return (
    <div className="u-stack">
      <UiInlineAlert>{t('reports.reconcile.note')}</UiInlineAlert>
      <UiSection card icon={IconName.Rotate} title={t('saviynt.recon.title')} lead={t('saviynt.recon.lead')}
        actions={can(PageKey.AdminSaviynt) ? <UiButton variant={UiButtonVariant.Ghost} icon={IconName.ArrowEnd} to={RoutePath.Saviynt}>{t('reports.reconcile.open')}</UiButton> : undefined}>
        <ReconcileSummary runs={saviynt.runs} findings={findings} />
      </UiSection>
      <ReconcileFindings findings={findings} />
      <ReconcileRuns runs={saviynt.runs.filter((r) => r.kind === SaviyntRunKind.Reconcile)} title={t('reports.reconcile.runs')} canExport={canExport} />
    </div>
  );
}
