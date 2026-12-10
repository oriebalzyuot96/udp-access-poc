import { useState } from 'react';
import { DELEGATION_STATUS_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { licenceKey, licenceValid } from '../../../core/data/utils/licence-label.util';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { DataTable } from '../../layout/components/DataTable';
import { Page } from '../../layout/components/Page';
import {
  IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiDialog, UiDialogPlacement, UiDropdown, UiInlineAlert, UiTag, UiTone, useToast,
} from '../../../shared/ui';
import '../styles/simulator.scss';
import '../styles/delegations.scss';
import type { DelegationCase } from '../interfaces/delegation-case.interface';
import type { DelegationFilters } from '../interfaces/delegation-filters.interface';
import { DelegationWhatTheySee } from './DelegationWhatTheySee';
import { DelegationCapacities } from './DelegationCapacities';
import { DelegationNightly } from './DelegationNightly';
import { DelegationAuditTrail } from './DelegationAuditTrail';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { DelegationStatus as EndedStatus } from '../../../core/data/enums/delegation-status.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';

const NO_FILTERS: DelegationFilters = { establishmentId: '', personId: '', status: '' };

/**
 * Wireframe B-17: who may act for each establishment right now, as received from the Delegation service (section 5.11).
 * Read-only (AS-DLG-02): requests, evidence and verification stay in the Delegation service.
 */
export function DelegationsPage() {
  const { t, local, formatDate } = useI18n();
  const { data, sel, dispatch } = useAccessStore();
  const { person: me } = useSession();
  const [ended, setEnded] = useState<Set<string>>(new Set());
  const { can } = usePermission();
  const { notify } = useToast();
  const [filters, setFilters] = useState<DelegationFilters>(NO_FILTERS);
  const [open, setOpen] = useState<DelegationCase | null>(null);

  const all = (data.delegations as DelegationCase[]).map((d) => (ended.has(d.id) ? { ...d, status: EndedStatus.Ended } : d));
  const endDelegation = (id: string): void => {
    const d = all.find((x) => x.id === id);
    if (!d || !me) return;
    setEnded((x) => new Set(x).add(id));
    dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind: AuditKind.DelegationEnded, actorId: me.id, subject: d.caseRef ?? d.id, detail: local(d.capacity), actedFor: d.establishmentId, roleUsed: d.roleId } });
    notify(t('nightly.endedNow'), UiTone.Success);
  };
  const rows = all.filter(
    (d) =>
      (!filters.establishmentId || d.establishmentId === filters.establishmentId) &&
      (!filters.personId || d.personId === filters.personId) &&
      (!filters.status || d.status === filters.status),
  );
  const representatives = [...new Set(all.map((d) => d.personId))];
  const canSimulate = can(PageKey.AdminSimulator, ActionType.Simulate);

  const personName = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const establishmentName = (id: string): string => { const e = sel.findEstablishment(id); return e ? local(e.name) : id; };
  const simulatorLink = (d: DelegationCase): string =>
    `${RoutePath.Simulator}?${new URLSearchParams({ person: d.personId, actingFor: d.establishmentId }).toString()}`;
  const openCase = (d: DelegationCase): void => notify(t('delegations.caseOpened', { case: d.caseRef ?? d.id }), UiTone.Info);

  return (
    <Page title={t('delegations.title')} lead={t('delegations.lead')} source="Wireframe B-17 · SRS-SS-AUTHZ 5.11">
      <UiInlineAlert>{t('delegations.note')}</UiInlineAlert>

      <div className="delegations__filters">
        <UiDropdown
          label={t('delegations.establishment')}
          value={filters.establishmentId}
          onChange={(v) => setFilters({ ...filters, establishmentId: v })}
          emptyLabel={t('delegations.filter.all')}
          options={data.establishments.map((e) => ({ value: e.id, label: local(e.name), hint: e.licence }))}
        />
        <UiDropdown
          label={t('delegations.person')}
          value={filters.personId}
          onChange={(v) => setFilters({ ...filters, personId: v })}
          emptyLabel={t('delegations.filter.all')}
          options={representatives.map((id) => ({ value: id, label: personName(id) }))}
        />
        <UiDropdown
          label={t('delegations.status')}
          value={filters.status}
          onChange={(v) => setFilters({ ...filters, status: v })}
          emptyLabel={t('delegations.filter.all')}
          options={Object.values(DelegationStatus).map((s) => ({ value: s, label: t(DELEGATION_STATUS_LABEL[s]) }))}
        />
      </div>

      <DataTable<DelegationCase>
        caption={t('delegations.title')}
        rows={rows}
        rowKey={(d) => d.id}
        columns={[
          {
            id: 'establishment', rowHeader: true,
            header: t('delegations.establishment'),
            cell: (d) => {
              const est = sel.findEstablishment(d.establishmentId);
              return est ? <>{local(est.name)} <UiTag>{est.licence}</UiTag> <UiBadge tone={licenceValid(est, sel.today) ? UiTone.Success : UiTone.Warning}>{t(licenceKey(est, sel.today), { date: formatDate(est.licenceValidUntil) })}</UiBadge></> : d.establishmentId;
            },
          },
          { id: 'person', primary: true, header: t('delegations.person'), cell: (d) => personName(d.personId) },
          { id: 'capacity', header: t('delegations.capacity'), cell: (d) => local(d.capacity) },
          {
            id: 'role', header: t('delegations.role'),
            cell: (d) => {
              const role = sel.publishedRole(d.roleId);
              return role ? local(role.name) : <UiBadge tone={UiTone.Warning}>{t('delegations.roleMissingShort')}</UiBadge>;
            },
          },
          { id: 'until', header: t('delegations.until'), dateValue: (d) => d.validUntil, sortValue: (d) => d.validUntil, cell: (d) => formatDate(d.validUntil) },
          {
            id: 'status', primary: true,
            header: t('delegations.status'),
            cell: (d) => <UiBadge tone={d.status === DelegationStatus.Active ? UiTone.Success : UiTone.Neutral}>{t(DELEGATION_STATUS_LABEL[d.status])}</UiBadge>,
          },
          { id: 'case', header: t('delegations.case'), cell: (d) => (d.caseRef ? <UiTag>{d.caseRef}</UiTag> : '—') },
          {
            id: 'actions', unsortable: true,
            header: t('delegations.actions'),
            cell: (d) => (
              <div className="delegations__actions">
                <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.Eye} onClick={() => setOpen(d)}>{t('delegations.sees')}</UiButton>
                <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} icon={IconName.Link} onClick={() => openCase(d)}>{t('delegations.openCase')}</UiButton>
                {canSimulate && <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} icon={IconName.Flask} to={simulatorLink(d)}>{t('delegations.simulate')}</UiButton>}
              </div>
            ),
          },
        ]}
      />

      <DelegationNightly ended={ended} onEnd={endDelegation} />
      <DelegationCapacities />
      <DelegationAuditTrail />

      <UiDialog
        open={open !== null}
        onClose={() => setOpen(null)}
        placement={UiDialogPlacement.End}
        title={t('delegations.sees.title', { person: open ? personName(open.personId) : '' })}
        subtitle={open ? `${establishmentName(open.establishmentId)} · ${local(open.capacity)}` : undefined}
      >
        {open && <DelegationWhatTheySee delegation={open} />}
      </UiDialog>
    </Page>
  );
}
