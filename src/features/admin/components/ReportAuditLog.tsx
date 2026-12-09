import { useState } from 'react';
import { Link } from 'react-router';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { AuditMode } from '../../../core/data/enums/audit-mode.enum';
import { AUDIT_MODE_LABEL } from '../constants/audit-mode-label.constants';
import type { AuditEvent } from '../../../core/data/interfaces/audit-event.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiDropdown, UiEmptyState, UiInlineAlert, UiTag } from '../../../shared/ui';
import { DataTable } from '../../layout/components/DataTable';

/**
 * The audit log (AS-AUD-07, AS-RPT-02). Acting for an establishment, assisted service and emergency access show both
 * the person who acted and the party acted for, with the role used (AS-AUD-05, FR-EST-07): this session's events, filtered to the reader's domains. Read-only:
 * nothing here can change or delete an entry.
 */
export function ReportAuditLog({ canExport }: { canExport: boolean }) {
  const { t, local, formatDateTime } = useI18n();
  const { audit, sel } = useAccessStore();
  const scope = useAdminScope();
  const [kind, setKind] = useState('');

  // An event about a role belongs to the role's domain; other events (sign-ins) only to readers of every domain.
  const rows = audit.filter((e) => {
    const role = sel.findRole(e.subject);
    const inScope = role ? scope.inScope(role.domain) : scope.domains === null;
    return inScope && (!kind || e.kind === kind);
  });

  return (
    <div className="u-stack">
      <UiInlineAlert>{t('reports.audit.note')}</UiInlineAlert>
      <UiDropdown label={t('reports.audit.kind')} value={kind} emptyLabel={t('reports.all')} onChange={setKind}
        options={Object.values(AuditKind).map((k) => ({ value: k, label: k }))} />
      {rows.length === 0 ? (
        <UiEmptyState icon={IconName.List} text={t('audit.empty')} />
      ) : (
        <DataTable<AuditEvent>
          caption={t('reports.tab.audit')}
          rows={rows}
          rowKey={(e) => e.id}
          exportName={canExport ? t('reports.tab.audit') : null}
          columns={[
            { id: 'at', header: t('audit.at'), rowHeader: true, dateValue: (e) => e.at, sortValue: (e) => e.at, cell: (e) => formatDateTime(e.at) },
            { id: 'kind', primary: true, header: t('audit.kind'), cell: (e) => <UiTag>{e.kind}</UiTag> },
            {
              id: 'actor', header: t('audit.actor'),
              cell: (e) => {
                const p = sel.findPerson(e.actorId);
                return p ? <Link to={routeTo(RoutePath.Person, { id: p.id })}>{local(p.name)}</Link> : e.actorId;
              },
            },
            {
              id: 'subject', primary: true, header: t('audit.subject'),
              cell: (e) => {
                const role = sel.findRole(e.subject);
                return role ? <Link to={routeTo(RoutePath.Role, { id: role.id })}>{local(role.name)}</Link> : <UiTag>{e.subject}</UiTag>;
              },
            },
            { id: 'mode', header: t('audit.mode'), cell: (e) => t(AUDIT_MODE_LABEL[e.mode ?? AuditMode.Self]) },
            {
              id: 'actedFor', header: t('audit.actedFor'),
              cell: (e) => {
                if (!e.actedFor) return '—';
                const est = sel.findEstablishment(e.actedFor);
                const p = sel.findPerson(e.actedFor);
                return est ? local(est.name) : p ? <Link to={routeTo(RoutePath.Person, { id: p.id })}>{local(p.name)}</Link> : <UiTag>{e.actedFor}</UiTag>;
              },
            },
            {
              id: 'roleUsed', header: t('audit.roleUsed'),
              cell: (e) => {
                if (!e.roleUsed) return '—';
                const role = sel.findRole(e.roleUsed);
                return role ? <Link to={routeTo(RoutePath.Role, { id: role.id })}>{local(role.name)}</Link> : <UiTag>{e.roleUsed}</UiTag>;
              },
            },
            { id: 'detail', header: t('audit.detail'), cell: (e) => <UiTag>{e.detail}</UiTag> },
            { id: 'correlation', header: t('audit.correlation'), sortValue: (e) => e.correlationId ?? '', cell: (e) => (e.correlationId ? <code dir="ltr">{e.correlationId}</code> : '—') },
          ]}
        />
      )}
    </div>
  );
}
