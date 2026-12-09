import { Link } from 'react-router';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import type { Delegation } from '../../../core/data/interfaces/delegation.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { UiInlineAlert } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';

/** The delegation officer's report (B.1): the active delegations, read-only. */
export function ReportDelegationsTab({ canExport }: { canExport: boolean }) {
  const { t, local, formatDate } = useI18n();
  const { data, sel } = useAccessStore();
  const rows = data.delegations.filter((d) => d.status === DelegationStatus.Active && d.validUntil >= sel.today);
  const name = (id: string): string => local(sel.findPerson(id)?.name ?? { en: id, ar: id });
  return (
    <div className="u-stack">
      <UiInlineAlert>{t('reports.delegations.note')}</UiInlineAlert>
      <DataTable<Delegation>
        caption={t('reports.tab.delegations')}
        rows={rows}
        rowKey={(d) => d.id}
        exportName={canExport ? t('reports.tab.delegations') : null}
        columns={[
          { id: 'person', header: t('reports.person'), rowHeader: true, sortValue: (d) => name(d.personId), cell: (d) => <Link to={routeTo(RoutePath.Person, { id: d.personId })}>{name(d.personId)}</Link> },
          { id: 'establishment', primary: true, header: t('reports.delegations.establishment'), cell: (d) => { const e = sel.findEstablishment(d.establishmentId); return e ? local(e.name) : d.establishmentId; } },
          { id: 'capacity', header: t('reports.delegations.capacity'), cell: (d) => local(d.capacity) },
          { id: 'role', header: t('reports.role'), cell: (d) => local(sel.findRole(d.roleId)?.name ?? { en: d.roleId, ar: d.roleId }) },
          { id: 'until', primary: true, header: t('reports.delegations.until'), dateValue: (d) => d.validUntil, sortValue: (d) => d.validUntil, cell: (d) => formatDate(d.validUntil) },
        ]}
      />
    </div>
  );
}
