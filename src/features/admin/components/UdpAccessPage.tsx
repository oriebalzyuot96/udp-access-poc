import { useState } from 'react';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { AccountStatus } from '../../../core/data/enums/account-status.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiConfirmDialog, UiConfirmTone, UiInlineAlert, UiSearchField, UiTable, UiTextarea, UiTone, useToast } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { PROVIDER_LABEL } from '../../sign-in/constants/sign-in-page.constants';
import { UdpAccessAction } from '../enums/udp-access-action.enum';
import { UDP_ACCESS_DIALOG as DIALOG_TEXT } from '../constants/udp-access.constants';

/**
 * FRS-UDP-UM V1.0 UC-17, UM-FR-011, UM-FR-038, UM-FR-069, section 9.5 and 10.1: the UDP Access Administrator searches a
 * user, staff or external customer, and suspends, restores or ends his access to the UDP, always with a reason. The three
 * statuses stay apart: the identity account is read from its provider, each assignment keeps its own status. He cannot
 * disable an identity account, grant a role or export.
 */
export function UdpAccessPage() {
  const { t, local, formatDateTime } = useI18n();
  const { can } = usePermission();
  const { notify } = useToast();
  const { person: me } = useSession();
  const { data, sel, suspensions, dispatch } = useAccessStore();
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<{ person: Person; action: UdpAccessAction } | null>(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const canSuspend = can(PageKey.AdminUdpAccess, ActionType.Suspend);
  const canEnd = can(PageKey.AdminUdpAccess, ActionType.EndAccess);
  const q = query.trim().toLowerCase();
  const people = data.people.filter((p) => !q || local(p.name).toLowerCase().includes(q) || (p.udpCid ?? '').toLowerCase().includes(q) || (p.employeeNumber ?? '').toLowerCase().includes(q));
  const holdOf = (id: string) => suspensions.find((s) => s.personId === id);

  const close = (): void => {
    setTarget(null);
    setReason('');
    setError(null);
  };
  const confirm = (): void => {
    if (!target || !me) return;
    const name = local(target.person.name);
    const at = new Date().toISOString();
    // FRS 9.5, UC-17: suspend, restore and end each need a reason.
    if (!reason.trim()) return setError(t('person.suspendReasonRequired'));
    if (target.action === UdpAccessAction.Restore) {
      dispatch({ type: StoreAction.RestorePerson, personId: target.person.id, actorId: me.id, at, reason: reason.trim() });
      notify(t('udpAccess.restored', { name }), UiTone.Success);
      return close();
    }
    dispatch({ type: target.action === UdpAccessAction.End ? StoreAction.EndAccess : StoreAction.SuspendPerson, personId: target.person.id, actorId: me.id, at, reason: reason.trim() });
    notify(t(target.action === UdpAccessAction.End ? 'udpAccess.ended' : 'udpAccess.suspended', { name }), UiTone.Warning);
    close();
  };

  const assignmentText = (p: Person): string => {
    if (p.population !== UserPopulation.Staff) {
      const rel = data.delegations.filter((d) => d.personId === p.id && d.status === DelegationStatus.Active).length;
      return t('udpAccess.customerRights', { count: rel });
    }
    const all = sel.assignmentsOf(p.id);
    const active = all.filter((a) => a.status === AssignmentStatus.Active).length;
    const suspended = all.filter((a) => a.status === AssignmentStatus.Suspended).length;
    return t('udpAccess.assignments', { active, suspended });
  };

  const dialog = DIALOG_TEXT[target?.action ?? UdpAccessAction.Suspend];

  return (
    <Page title={t('udpAccess.title')} lead={t('udpAccess.lead')} source="FRS-UDP-UM V1.0 UC-17 · 9.5 · 10.1">
      <UiInlineAlert icon={IconName.Info}>{t('udpAccess.limits')}</UiInlineAlert>
      <UiSearchField label={t('udpAccess.search')} placeholder={t('udpAccess.search.placeholder')} value={query} onChange={setQuery} clearLabel={t('udpAccess.clear')} />
      <UiTable<Person>
        caption={t('udpAccess.title')}
        rows={people}
        rowKey={(p) => p.id}
        columns={[
          { id: 'name', header: t('people.name'), rowHeader: true, primary: true, cell: (p) => local(p.name) },
          { id: 'population', header: t('udpAccess.col.population'), cell: (p) => t(p.population === UserPopulation.Staff ? 'udpAccess.staff' : 'udpAccess.customer') },
          { id: 'identity', header: t('udpAccess.col.identity'), cell: (p) => <span><UiBadge tone={p.accountStatus === AccountStatus.Disabled ? UiTone.Danger : UiTone.Success}>{t(p.accountStatus === AccountStatus.Disabled ? 'person.account.disabled' : 'person.account.active')}</UiBadge> <small>· {t(PROVIDER_LABEL[p.provider])}</small></span> },
          {
            id: 'access',
            header: t('udpAccess.col.access'),
            cell: (p) => {
              const h = holdOf(p.id);
              if (!h) return <UiBadge tone={UiTone.Success}>{t('udpAccess.status.active')}</UiBadge>;
              return (
                <span>
                  <UiBadge tone={h.ended ? UiTone.Danger : UiTone.Warning}>{t(h.ended ? 'udpAccess.status.ended' : 'udpAccess.status.suspended')}</UiBadge>{' '}
                  <small>{h.reason} · {formatDateTime(h.at)}</small>
                </span>
              );
            },
          },
          { id: 'assignments', header: t('udpAccess.col.assignments'), cell: assignmentText },
          {
            id: 'action',
            header: t('udpAccess.col.action'),
            cell: (p) => {
              const h = holdOf(p.id);
              if (h?.ended) return t('udpAccess.endedNote');
              return (
                <div className="u-cluster">
                  {canSuspend && (
                    <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={h ? IconName.Rotate : IconName.Lock} onClick={() => setTarget({ person: p, action: h ? UdpAccessAction.Restore : UdpAccessAction.Suspend })}>
                      {t(h ? 'person.restoreAccess' : 'person.suspendAccess')}
                    </UiButton>
                  )}
                  {canEnd && (
                    <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.XCircle} onClick={() => setTarget({ person: p, action: UdpAccessAction.End })}>
                      {t('udpAccess.end')}
                    </UiButton>
                  )}
                </div>
              );
            },
          },
        ]}
      />
      <UiConfirmDialog
        open={!!target}
        tone={target?.action === UdpAccessAction.Restore ? UiConfirmTone.Default : UiConfirmTone.Danger}
        title={t(dialog.title, { name: target ? local(target.person.name) : '' })}
        message={t(dialog.lead)}
        confirmLabel={t(target?.action === UdpAccessAction.End ? 'udpAccess.end' : target?.action === UdpAccessAction.Restore ? 'person.restoreAccess' : 'person.suspendAccess')}
        confirmIcon={target?.action === UdpAccessAction.Restore ? IconName.Rotate : IconName.Lock}
        cancelLabel={t('common.cancel')}
        onConfirm={confirm}
        onCancel={close}
      >
        {target && (
          <UiTextarea label={t('person.suspendReason')} placeholder={t('person.suspendReasonPlaceholder')} value={reason} onChange={setReason} error={error} rows={3} />
        )}
      </UiConfirmDialog>
    </Page>
  );
}
