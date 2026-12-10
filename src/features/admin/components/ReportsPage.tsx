import { useState, type ReactNode } from 'react';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiInlineAlert, UiPageSkeleton, UiTabs } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { REPORT_TAB } from '../constants/report-labels.constants';
import { ReportTab } from '../enums/report-tab.enum';
import { useReportData } from '../hooks/use-report-data.hook';
import { ReportAuditLog } from './ReportAuditLog';
import { ReportAccountsTab } from './ReportAccountsTab';
import { ReportExternalTab } from './ReportExternalTab';
import { ReportControlsTab } from './ReportControlsTab';
import { ReportDelegationsTab } from './ReportDelegationsTab';
import { ReportDenialsTab } from './ReportDenialsTab';
import { ReportDormantTab } from './ReportDormantTab';
import { ReportReconcileTab } from './ReportReconcileTab';
import { ReportWhoTab } from './ReportWhoTab';

const STAFF_TABS = [ReportTab.WhoCanDo, ReportTab.Reconciliation, ReportTab.Dormant, ReportTab.Denials, ReportTab.Audit, ReportTab.Controls, ReportTab.Accounts, ReportTab.External];

/**
 * Wireframe B-19 (SRS-SS-AUTHZ B.6.18, AS-RPT-01..04, AS-AUD-07; FRS 11.5): who can do what, the reconciliation
 * with Saviynt, dormant access, denials and the audit log, each within the reader's domains. Reports are read-only.
 */
export function ReportsPage() {
  const { t } = useI18n();
  const scope = useAdminScope();
  const { can } = usePermission();
  const report = useReportData();
  const tabs = scope.delegationsOnly ? [ReportTab.Delegations] : STAFF_TABS;
  const [tab, setTab] = useState<ReportTab>(tabs[0] ?? ReportTab.Delegations);
  const canExport = can(PageKey.AdminReports, ActionType.Export);

  const body = (): ReactNode => {
    switch (tab) {
      case ReportTab.WhoCanDo: return <ReportWhoTab canExport={canExport} />;
      case ReportTab.Reconciliation: return <ReportReconcileTab canExport={canExport} />;
      case ReportTab.Dormant: return report ? <ReportDormantTab lastUse={report.lastUse} canExport={canExport} /> : <UiPageSkeleton label={t('loader.page')} />;
      case ReportTab.Denials: return report ? <ReportDenialsTab denials={report.denials} canExport={canExport} /> : <UiPageSkeleton label={t('loader.page')} />;
      case ReportTab.Audit: return <ReportAuditLog canExport={canExport} />;
      case ReportTab.Delegations: return <ReportDelegationsTab canExport={canExport} />;
      case ReportTab.Controls: return <ReportControlsTab canExport={canExport} />;
      case ReportTab.Accounts: return <ReportAccountsTab canExport={canExport} />;
      case ReportTab.External: return <ReportExternalTab canExport={canExport} />;
    }
  };

  return (
    <Page title={t('reports.title')} lead={t(scope.delegationsOnly ? 'reports.leadDelegations' : 'reports.lead')} source="Wireframe B-19">
      <UiInlineAlert>{t('reports.readOnly')}</UiInlineAlert>
      <UiTabs label={t('reports.title')} value={tab} onChange={setTab} tabs={tabs.map((x) => ({ value: x, label: t(REPORT_TAB[x].label), icon: REPORT_TAB[x].icon }))}>
        {body()}
      </UiTabs>
    </Page>
  );
}
