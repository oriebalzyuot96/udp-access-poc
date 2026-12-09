import { DataTable } from '../../layout/components/DataTable';
import type { AuditEvent } from '../../../core/data/interfaces/audit-event.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { Page } from '../../layout/components/Page';
import { IconName, UiEmptyState, UiInlineAlert, UiTag } from '../../../shared/ui';

/** The events this session wrote: sign-ins, decisions, role changes. Read-only and append-only. */
export function AuditPage() {
  const { t, local, formatDateTime } = useI18n();
  const { audit, sel } = useAccessStore();

  return (
    <Page title={t('audit.title')} lead={t('audit.lead')} source="SRS-SS-AUTHZ AS-AUD">
      <UiInlineAlert>{t('audit.note')}</UiInlineAlert>
      {audit.length === 0 ? (
        <UiEmptyState icon={IconName.List} text={t('audit.empty')} />
      ) : (
        <DataTable<AuditEvent>
          caption={t('audit.title')}
          rows={audit}
          rowKey={(e) => e.id}
          columns={[
            { id: 'at', header: t('audit.at'), rowHeader: true, sortValue: (e) => e.at, cell: (e) => formatDateTime(e.at) },
            { id: 'kind', primary: true, header: t('audit.kind'), cell: (e) => <UiTag>{e.kind}</UiTag> },
            { id: 'actor', header: t('audit.actor'), cell: (e) => local(sel.findPerson(e.actorId)?.name ?? { en: e.actorId, ar: e.actorId }) },
            { id: 'subject', primary: true, header: t('audit.subject'), cell: (e) => <UiTag>{e.subject}</UiTag> },
            { id: 'detail', header: t('audit.detail'), cell: (e) => <UiTag>{e.detail}</UiTag> },
          ]}
        />
      )}
    </Page>
  );
}
