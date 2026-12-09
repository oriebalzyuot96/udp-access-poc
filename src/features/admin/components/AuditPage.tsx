import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { Page } from '../../layout/components/Page';
import { ReportAuditLog } from './ReportAuditLog';

/** The events this session wrote: sign-ins, decisions, role changes. Read-only and append-only (AS-AUD-07). The same log is a tab of Reports. */
export function AuditPage() {
  const { t } = useI18n();
  const { can } = usePermission();
  return (
    <Page title={t('audit.title')} lead={t('audit.lead')} source="SRS-SS-AUTHZ AS-AUD">
      <ReportAuditLog canExport={can(PageKey.AdminAudit, ActionType.Export)} />
    </Page>
  );
}
