import { useState } from 'react';
import { Link } from 'react-router';
import { DOMAIN_LABEL, SOURCE_LABEL } from '../../../core/authz/constants/labels.constants';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { UiInlineAlert } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { REPORT_DORMANT_DAYS } from '../constants/report.constants';
import type { ReportDormantRow } from '../interfaces/report-dormant-row.interface';
import type { ReportLastUse } from '../interfaces/report-last-use.interface';
import { ReportDomainFilter } from './ReportDomainFilter';

const DAY_MS = 86_400_000;

/** Assignments not used in 90 days (AS-RPT-04, FRS 11.5 "without recent use"). */
export function ReportDormantTab({ lastUse, canExport }: { lastUse: ReportLastUse[]; canExport: boolean }) {
  const { t, local, formatDate } = useI18n();
  const { data, sel } = useAccessStore();
  const scope = useAdminScope();
  const [domain, setDomain] = useState('');

  const today = Date.parse(sel.today);
  const rows: ReportDormantRow[] = data.assignments
    .filter((a) => sel.inEffect(a))
    .flatMap((a) => {
      const role = sel.findRole(a.roleId);
      if (!role || !scope.inScope(role.domain) || (domain && role.domain !== domain)) return [];
      const lastUsed = lastUse.find((u) => u.assignmentId === a.id)?.lastUsed ?? null;
      const days = Math.floor((today - Date.parse(lastUsed ?? a.start)) / DAY_MS);
      return days >= REPORT_DORMANT_DAYS ? [{ assignment: a, role, lastUsed, days }] : [];
    });

  return (
    <div className="u-stack">
      <UiInlineAlert>{t('reports.dormant.note', { days: REPORT_DORMANT_DAYS })}</UiInlineAlert>
      <ReportDomainFilter value={domain} onChange={setDomain} />
      <DataTable<ReportDormantRow>
        caption={t('reports.tab.dormant')}
        rows={rows}
        rowKey={(r) => r.assignment.id}
        exportName={canExport ? t('reports.tab.dormant') : null}
        columns={[
          {
            id: 'person', header: t('reports.person'), rowHeader: true, sortValue: (r) => local(sel.findPerson(r.assignment.personId)?.name ?? { en: '', ar: '' }),
            cell: (r) => <Link to={routeTo(RoutePath.Person, { id: r.assignment.personId })}>{local(sel.findPerson(r.assignment.personId)?.name ?? { en: r.assignment.personId, ar: r.assignment.personId })}</Link>,
          },
          { id: 'role', primary: true, header: t('reports.role'), sortValue: (r) => local(r.role.name), cell: (r) => <Link to={routeTo(RoutePath.Role, { id: r.role.id })}>{local(r.role.name)}</Link> },
          { id: 'domain', header: t('reports.domain'), cell: (r) => t(DOMAIN_LABEL[r.role.domain]) },
          { id: 'source', header: t('reports.source'), cell: (r) => t(SOURCE_LABEL[r.assignment.source]) },
          { id: 'lastUsed', header: t('reports.dormant.lastUsed'), dateValue: (r) => r.lastUsed, sortValue: (r) => r.lastUsed ?? '', cell: (r) => (r.lastUsed ? formatDate(r.lastUsed) : t('reports.dormant.never')) },
          { id: 'days', primary: true, header: t('reports.dormant.days'), sortValue: (r) => r.days, cell: (r) => r.days },
          { id: 'end', header: t('reports.dormant.end'), dateValue: (r) => r.assignment.end, sortValue: (r) => r.assignment.end ?? '9999', cell: (r) => (r.assignment.end ? formatDate(r.assignment.end) : t('reports.dormant.noEnd')) },
        ]}
      />
    </div>
  );
}
