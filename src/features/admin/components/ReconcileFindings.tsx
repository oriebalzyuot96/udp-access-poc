import { Link } from 'react-router';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiEmptyState, UiSection, UiTone } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';
import { RECONCILE_FINDING } from '../constants/reconcile-labels.constants';
import type { SaviyntFinding } from '../interfaces/saviynt-finding.interface';

/**
 * Wireframe B-19: each difference of the nightly reconciliation as a table (person, role, difference, action taken,
 * follow-up). Each line links to the person and the role; Saviynt wins (AS-ASG-03).
 */
export function ReconcileFindings({ findings, canExport }: { findings: SaviyntFinding[]; canExport: boolean }) {
  const { t, local } = useI18n();
  const { sel } = useAccessStore();
  const personName = (f: SaviyntFinding): string => { const p = sel.findPerson(f.personId); return p ? local(p.name) : f.personId; };
  const roleName = (f: SaviyntFinding): string => { const r = sel.findRole(f.roleId); return r ? local(r.name) : f.roleId; };
  const failed = (f: SaviyntFinding): boolean => f.applied === false;
  const title = t('saviynt.findings');
  return (
    <UiSection card icon={IconName.Check} title={title} lead={t('saviynt.findingsLead')}>
      {findings.length === 0 ? (
        <UiEmptyState icon={IconName.Check} text={t('saviynt.noFindings')} />
      ) : (
        <DataTable<SaviyntFinding>
          caption={title}
          rows={findings}
          rowKey={(f) => f.id}
          exportName={canExport ? title : null}
          columns={[
            { id: 'person', header: t('saviynt.col.person'), rowHeader: true, primary: true, sortValue: personName, cell: (f) => <Link to={routeTo(RoutePath.Person, { id: f.personId })}>{personName(f)}</Link> },
            { id: 'role', header: t('saviynt.col.role'), sortValue: roleName, cell: (f) => <Link to={routeTo(RoutePath.Role, { id: f.roleId })}>{roleName(f)}</Link> },
            { id: 'difference', header: t('saviynt.col.difference'), cell: (f) => t(RECONCILE_FINDING[f.kind].text) },
            {
              id: 'action',
              header: t('saviynt.col.action'),
              cell: (f) => (failed(f) ? <UiBadge tone={UiTone.Danger}>{t('saviynt.outcome.failed')}</UiBadge> : <UiBadge tone={RECONCILE_FINDING[f.kind].tone}>{t(RECONCILE_FINDING[f.kind].outcome)}</UiBadge>),
            },
            { id: 'followUp', header: t('saviynt.col.followUp'), cell: (f) => t(failed(f) ? 'saviynt.followUp.checkDge' : RECONCILE_FINDING[f.kind].followUp) },
          ]}
        />
      )}
      <p className="u-muted">{t('saviynt.findingsFoot')}</p>
    </UiSection>
  );
}
