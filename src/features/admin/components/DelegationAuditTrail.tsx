import { AuditMode } from '../../../core/data/enums/audit-mode.enum';
import type { AuditEvent } from '../../../core/data/interfaces/audit-event.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiSection, UiTable, UiTag } from '../../../shared/ui';

/** AS-DLG-07: every action taken for an establishment names both the person who acted and the establishment. */
export function DelegationAuditTrail() {
  const { t, local, formatDateTime } = useI18n();
  const { audit, sel } = useAccessStore();
  const rows = audit.filter((e) => e.mode === AuditMode.ActingFor || (e.actedFor && sel.findEstablishment(e.actedFor)));
  const person = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const est = (id?: string): string => { const e = id ? sel.findEstablishment(id) : undefined; return e ? local(e.name) : id ?? '—'; };

  return (
    <UiSection card icon={IconName.List} title={t('dlgAudit.title')} lead={t('dlgAudit.lead')}>
      {rows.length === 0 ? <p>{t('dlgAudit.none')}</p> : (
        <UiTable<AuditEvent>
          caption={t('dlgAudit.title')}
          rows={rows}
          rowKey={(e) => e.id}
          columns={[
            { id: 'at', header: t('dlgAudit.col.at'), cell: (e) => formatDateTime(e.at) },
            { id: 'person', header: t('dlgAudit.col.person'), rowHeader: true, primary: true, cell: (e) => person(e.actorId) },
            { id: 'est', header: t('dlgAudit.col.est'), cell: (e) => est(e.actedFor) },
            { id: 'what', header: t('dlgAudit.col.what'), cell: (e) => <><UiTag>{e.subject}</UiTag> {e.detail}</> },
            { id: 'role', header: t('dlgAudit.col.role'), cell: (e) => { const r = e.roleUsed ? sel.findRole(e.roleUsed) : undefined; return r ? local(r.name) : '—'; } },
          ]}
        />
      )}
    </UiSection>
  );
}
