import { useState } from 'react';
import { Link } from 'react-router';
import { DOMAIN_LABEL, STEP_LABEL } from '../../../core/authz/constants/labels.constants';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { DecisionStep } from '../../../core/data/enums/decision-step.enum';
import { Portal } from '../../../core/data/enums/portal.enum';
import { ReasonCode } from '../../../core/data/enums/reason-code.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiDropdown, UiSection, UiStatGrid, type UiTableColumn } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { REPORT_PORTAL_LABEL, REPORT_REASON_LABEL } from '../constants/report-labels.constants';
import type { ReportDenial } from '../interfaces/report-denial.interface';
import { ReportDomainFilter } from './ReportDomainFilter';

/**
 * Denials and conflicts by service, portal, decision step and reason (AS-RPT-03, FRS 11.5). Unavailability
 * (step 1, the service could not decide) is reported separately: it is not a refusal of the person.
 */
export function ReportDenialsTab({ denials, canExport }: { denials: ReportDenial[]; canExport: boolean }) {
  const { t, local, formatDate } = useI18n();
  const { sel } = useAccessStore();
  const scope = useAdminScope();
  const { can } = usePermission();
  const [domain, setDomain] = useState('');
  const [portal, setPortal] = useState('');
  const [step, setStep] = useState('');
  const [reason, setReason] = useState('');

  const rows = denials.filter((d) => scope.inScope(d.domain) && (!domain || d.domain === domain) && (!portal || d.portal === portal));
  const unavailable = rows.filter((d) => d.step === DecisionStep.CurrentInputs);
  const refused = rows.filter((d) => d.step !== DecisionStep.CurrentInputs && (!step || String(d.step) === step) && (!reason || d.reason === reason));
  const sum = (list: ReportDenial[]): number => list.reduce((n, d) => n + d.count, 0);
  const steps = Object.values(DecisionStep).filter((s): s is DecisionStep => typeof s === 'number' && s !== DecisionStep.CurrentInputs);

  const columns = (withReason: boolean): UiTableColumn<ReportDenial>[] => [
    { id: 'date', header: t('reports.date'), rowHeader: true, dateValue: (d) => d.date, sortValue: (d) => d.date, cell: (d) => formatDate(d.date) },
    { id: 'service', primary: true, header: t('reports.denials.service'), sortValue: (d) => local(d.name), cell: (d) => local(d.name) },
    { id: 'domain', header: t('reports.domain'), cell: (d) => t(DOMAIN_LABEL[d.domain]) },
    { id: 'portal', header: t('reports.denials.portal'), cell: (d) => t(REPORT_PORTAL_LABEL[d.portal]) },
    ...(withReason
      ? [
        { id: 'step', header: t('reports.denials.step'), sortValue: (d: ReportDenial) => d.step, cell: (d: ReportDenial) => t('reports.denials.stepValue', { step: d.step, name: t(STEP_LABEL[d.step]) }) },
        { id: 'reason', primary: true, header: t('reports.denials.reason'), cell: (d: ReportDenial) => t(REPORT_REASON_LABEL[d.reason]) },
      ]
      : []),
    { id: 'count', primary: true, header: t('reports.denials.count'), sortValue: (d) => d.count, cell: (d) => d.count },
    {
      id: 'drill', header: t('reports.denials.drill'), unsortable: true,
      cell: (d) => {
        const person = d.personId ? sel.findPerson(d.personId) : undefined;
        if (!person) return '—';
        return (
          <ul className="u-cluster">
            <li><Link to={routeTo(RoutePath.Person, { id: person.id })}>{local(person.name)}</Link></li>
            {can(PageKey.AdminSimulator) && <li><Link to={`${routeTo(RoutePath.Simulator)}?person=${encodeURIComponent(person.id)}`}>{t('reports.denials.simulate')}</Link></li>}
          </ul>
        );
      },
    },
  ];

  return (
    <div className="u-stack">
      <UiStatGrid
        label={t('reports.tab.denials')}
        items={[
          { id: 'denials', value: sum(refused), label: t('reports.denials.total') },
          { id: 'conflicts', value: sum(refused.filter((d) => d.reason === ReasonCode.SodViolation)), label: t('reports.denials.conflicts') },
          { id: 'unavailable', value: sum(unavailable), label: t('reports.denials.unavailable') },
        ]}
      />
      <div className="u-cluster">
        <ReportDomainFilter value={domain} onChange={setDomain} />
        <UiDropdown label={t('reports.denials.portal')} value={portal} emptyLabel={t('reports.all')} onChange={setPortal}
          options={Object.values(Portal).map((p) => ({ value: p, label: t(REPORT_PORTAL_LABEL[p]) }))} />
        <UiDropdown label={t('reports.denials.step')} value={step} emptyLabel={t('reports.all')} onChange={setStep}
          options={steps.map((s) => ({ value: String(s), label: t('reports.denials.stepValue', { step: s, name: t(STEP_LABEL[s]) }) }))} />
        <UiDropdown label={t('reports.denials.reason')} value={reason} emptyLabel={t('reports.all')} onChange={setReason}
          options={Object.values(ReasonCode).filter((r) => r !== ReasonCode.PolicyUnavailable).map((r) => ({ value: r, label: t(REPORT_REASON_LABEL[r]) }))} />
      </div>

      <UiSection title={t('reports.denials.refused')} icon={IconName.XCircle} lead={t('reports.denials.refusedLead')}>
        <DataTable<ReportDenial> caption={t('reports.denials.refused')} rows={refused} rowKey={(d) => d.id} exportName={canExport ? t('reports.denials.refused') : null} columns={columns(true)} />
      </UiSection>

      <UiSection title={t('reports.denials.unavailableTitle')} icon={IconName.Alert} lead={t('reports.denials.unavailableLead')}>
        <DataTable<ReportDenial> caption={t('reports.denials.unavailableTitle')} rows={unavailable} rowKey={(d) => d.id} exportName={canExport ? t('reports.denials.unavailableTitle') : null} columns={columns(false)} />
      </UiSection>
    </div>
  );
}
