import { DataTable } from '../../layout/components/DataTable';
import { DELEGATION_STATUS_LABEL } from '../../../core/authz/constants/labels.constants';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import type { Delegation } from '../../../core/data/interfaces/delegation.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { Page } from '../../layout/components/Page';
import { UiBadge, UiInlineAlert, UiTag, UiTone } from '../../../shared/ui';

/** Wireframe B-17: who may act for which establishment, in which capacity, until when (read-only: the source is the establishment registry). */
export function DelegationsPage() {
  const { t, local, formatDate } = useI18n();
  const { data, sel } = useAccessStore();

  return (
    <Page title={t('delegations.title')} lead={t('delegations.lead')} source="Wireframe B-17">
      <UiInlineAlert>{t('delegations.note')}</UiInlineAlert>
      <DataTable<Delegation>
        caption={t('delegations.title')}
        rows={data.delegations}
        rowKey={(d) => d.id}
        columns={[
          { id: 'person', header: t('delegations.person'), rowHeader: true, cell: (d) => local(sel.findPerson(d.personId)?.name ?? { en: d.personId, ar: d.personId }) },
          {
            id: 'establishment', primary: true,
            header: t('delegations.establishment'),
            cell: (d) => {
              const est = sel.findEstablishment(d.establishmentId);
              return est ? <>{local(est.name)} <UiTag>{est.licence}</UiTag></> : d.establishmentId;
            },
          },
          { id: 'capacity', header: t('delegations.capacity'), cell: (d) => local(d.capacity) },
          { id: 'role', header: t('delegations.role'), cell: (d) => <UiTag>{d.roleId}</UiTag> },
          { id: 'until', header: t('delegations.until'), dateValue: (d) => d.validUntil, cell: (d) => formatDate(d.validUntil) },
          {
            id: 'status', primary: true,
            header: t('delegations.status'),
            cell: (d) => <UiBadge tone={d.status === DelegationStatus.Active ? UiTone.Success : UiTone.Neutral}>{t(DELEGATION_STATUS_LABEL[d.status])}</UiBadge>,
          },
        ]}
      />
    </Page>
  );
}
