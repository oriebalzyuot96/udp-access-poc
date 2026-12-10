import { useId, useState, type KeyboardEvent } from 'react';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { Exposure } from '../../../core/data/enums/exposure.enum';
import type { Permission } from '../../../core/data/interfaces/permission.interface';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import {
  IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiDropdown, UiEmptyState, UiIcon, UiInlineAlert, UiPageSkeleton, UiTag, UiTone, useToast,
} from '../../../shared/ui';
import { downloadCsv } from '../../../shared/ui/utils/csv.util';
import { Page } from '../../layout/components/Page';
import { PortalGroupCellState } from '../enums/portal-group-cell-state.enum';
import { useApprovalAccess } from '../hooks/use-approval-access.hook';
import { usePortalGroups } from '../hooks/use-portal-groups.hook';
import { PortalGroupBuildCheck } from './PortalGroupBuildCheck';
import type { PortalGroupData } from '../interfaces/portal-group-data.interface';
import type { PortalGroupEntry } from '../interfaces/portal-group-entry.interface';
import type { PortalGroupPortal } from '../interfaces/portal-group-portal.interface';
import { latestApproval } from '../utils/latest-approval.util';
import { portalEntrySubject } from '../utils/portal-entry-subject.util';
import { portalGroupCellState } from '../utils/portal-group-cell-state.util';
import '../styles/portal-group-grid.scss';

const STATE: Record<PortalGroupCellState, { label: TranslationKey; icon: IconName }> = {
  [PortalGroupCellState.InGroup]: { label: 'portalGroups.state.in', icon: IconName.CheckCircle },
  [PortalGroupCellState.NotInGroup]: { label: 'portalGroups.state.out', icon: IconName.Minus },
  [PortalGroupCellState.Pending]: { label: 'portalGroups.state.pending', icon: IconName.Clock },
  [PortalGroupCellState.NotAllowed]: { label: 'portalGroups.state.notAllowed', icon: IconName.Lock },
};

/** Wireframe B-18: which actions each portal and app may reach (SRS-SS-AUTHZ B.6.17, AS-CHN-01, AS-CHN-02). */
export function PortalGroupsPage() {
  const { t } = useI18n();
  const { data: groups } = usePortalGroups();
  return (
    <Page title={t('portalGroups.title')} lead={t('portalGroups.lead')} source="Wireframe B-18">
      {groups ? <PortalGroupsView initial={groups} /> : <UiPageSkeleton label={t('loader.page')} />}
      <PortalGroupBuildCheck />
    </Page>
  );
}

function PortalGroupsView({ initial }: { initial: PortalGroupData }) {
  const { t, local, isRtl } = useI18n();
  const { data, approvals } = useAccessStore();
  const { data: live, setEntries } = usePortalGroups();
  const approvalActions = useApprovalActions();
  const approvalAccess = useApprovalAccess();
  const { person } = useSession();
  const { can } = usePermission();
  const { inScope, domains } = useAdminScope();
  const { notify } = useToast();
  const captionId = useId();
  const entries = live?.entries ?? initial.entries;
  const itemOf = (e: PortalGroupEntry) => latestApproval(approvals, ApprovalKind.PortalGroup, portalEntrySubject(e.portal, e.permission));
  const [domain, setDomain] = useState('');
  const [reportPortal, setReportPortal] = useState('');
  const portals = initial.portals;

  const canEdit = can(PageKey.AdminPortalGroups, ActionType.Edit);
  const canApprove = can(PageKey.AdminPortalGroups, ActionType.ApproveExternal);
  const canExport = can(PageKey.AdminPortalGroups, ActionType.Export);

  const domainOf = (p: Permission): string => p.key.split(':')[0] ?? '';
  const rows = data.permissions.filter((p) => inScope(domainOf(p)) && (!domain || domainOf(p) === domain));
  const pending = entries.filter((e) => e.pending && rows.some((p) => p.key === e.permission));
  const portalName = (id: string): string => local(portals.find((p) => p.id === id)?.name ?? { en: id, ar: id });
  const permissionName = (key: string): string => {
    const p = data.permissions.find((x) => x.key === key);
    return p ? local(p.name) : key;
  };

  const toggle = (portal: PortalGroupPortal, permission: Permission, state: PortalGroupCellState): void => {
    const names = { action: local(permission.name), portal: local(portal.name) };
    const same = (e: PortalGroupEntry): boolean => e.portal === portal.id && e.permission === permission.key;
    if (state === PortalGroupCellState.NotInGroup) {
      // AS-CHN-01 is enforced by portalGroupCellState: a not-allowed cell has no button. An external entry waits for InfoSec
      // in the approvals inbox (B.5, portal group change).
      setEntries((list) => [...list.filter((e) => !same(e)), { portal: portal.id, permission: permission.key, pending: portal.external, requestedBy: person?.id ?? null, requestedAt: nowIso() }]);
      if (portal.external) {
        approvalActions.submitApproval({
          kind: ApprovalKind.PortalGroup,
          subjectId: portalEntrySubject(portal.id, permission.key),
          title: { en: `${portal.name.en}: add “${permission.name.en}”`, ar: `${portal.name.ar}: إضافة «${permission.name.ar}»` },
          domain: Domain.Platform,
          risk: permission.sensitivity,
          infoSec: true,
          changes: [{ en: `An external entry is added to the ${portal.name.en} group`, ar: `يُضاف إدخال خارجي إلى مجموعة ${portal.name.ar}` }],
          diff: [{ change: DiffChange.Added, text: { en: `Action ${permission.key} on the external ${portal.name.en}`, ar: `الإجراء ${permission.key} على ${portal.name.ar} الخارجية` } }],
          checks: [{ id: 'exposure', ok: true, text: { en: 'The service declared this action for external use', ar: 'صرّحت الخدمة بهذا الإجراء للاستخدام الخارجي' } }],
          summary: { en: `${portal.name.en} can reach “${permission.name.en}” once the policy bundle is published.`, ar: `تصل ${portal.name.ar} إلى «${permission.name.ar}» بعد نشر حزمة السياسات.` },
        });
      }
      notify(t(portal.external ? 'portalGroups.toast.pending' : 'portalGroups.toast.added', names), portal.external ? UiTone.Info : UiTone.Success);
    } else {
      const entry = entries.find(same);
      const item = entry?.pending ? itemOf(entry) : undefined;
      if (item && approvalAccess.canWithdraw(item)) approvalActions.withdraw(item.id);
      setEntries((list) => list.filter((e) => !same(e)));
      notify(t(state === PortalGroupCellState.Pending ? 'portalGroups.toast.withdrawn' : 'portalGroups.toast.removed', names), UiTone.Success);
    }
  };

  const decide = (entry: PortalGroupEntry, approve: boolean): void => {
    const names = { action: permissionName(entry.permission), portal: portalName(entry.portal) };
    // The quick decision is the same store decision as in the approvals inbox; the entry follows its item.
    const item = itemOf(entry);
    if (!item || !approvalAccess.canDecide(item)) return;
    if (approve) approvalActions.approve(item.id);
    else approvalActions.reject(item.id, t('wiring.portal.refusedNote'));
    notify(t(approve ? 'portalGroups.toast.approved' : 'portalGroups.toast.refused', names), approve ? UiTone.Success : UiTone.Info);
  };

  /** AS-CHN-02: every action a portal can reach (and what waits for InfoSec), one portal or all. */
  const exportReport = (): void => {
    const chosen = portals.filter((p) => !reportPortal || p.id === reportPortal);
    const lines = chosen.flatMap((portal) =>
      data.permissions
        .filter((p) => inScope(domainOf(p)))
        .map((p) => ({ p, state: portalGroupCellState(portal, p, entries) }))
        .filter(({ state }) => state === PortalGroupCellState.InGroup || state === PortalGroupCellState.Pending)
        .map(({ p, state }) => [
          local(portal.name),
          t(portal.external ? 'portalGroups.external' : 'portalGroups.internal'),
          p.key,
          local(p.name),
          p.exposure.map((x) => t(x === Exposure.External ? 'portalGroups.external' : 'portalGroups.internal')).join(' / '),
          t(STATE[state].label),
        ]),
    );
    const header = [t('portalGroups.csv.portal'), t('portalGroups.csv.portalKind'), t('portalGroups.csv.key'), t('portalGroups.csv.action'), t('portalGroups.csv.exposure'), t('portalGroups.csv.state')];
    downloadCsv(`portal-report-${reportPortal || 'all'}`, header, lines);
    notify(t('portalGroups.toast.exported', { count: lines.length }), UiTone.Success);
  };

  /** Arrow keys move between the cells' buttons, like a grid; Tab still visits each in order. */
  const onGridKey = (event: KeyboardEvent<HTMLTableSectionElement>): void => {
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>('[data-cell]');
    if (!cell) return;
    const [r = 0, c = 0] = (cell.dataset.cell ?? '0:0').split(':').map(Number);
    const step: Record<string, [number, number]> = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, isRtl ? 1 : -1], ArrowRight: [0, isRtl ? -1 : 1],
    };
    const move = step[event.key];
    if (!move) return;
    // Skip cells without a button (not allowed, or read-only) in the direction of travel.
    for (let k = 1; k <= Math.max(rows.length, portals.length); k += 1) {
      const next = event.currentTarget.querySelector<HTMLElement>(`[data-cell="${r + move[0] * k}:${c + move[1] * k}"] button`);
      if (next) {
        event.preventDefault();
        next.focus();
        return;
      }
    }
  };

  const exposureBadges = (p: Permission) => (
    <span className="portal-group-grid__exposure">
      {p.exposure.map((x) => (
        <UiBadge key={x} tone={x === Exposure.External ? UiTone.Warning : UiTone.Neutral}>{t(x === Exposure.External ? 'portalGroups.external' : 'portalGroups.internal')}</UiBadge>
      ))}
    </span>
  );

  const domainOptions = (domains ?? Object.values(Domain)).map((d) => ({ value: d, label: t(DOMAIN_LABEL[d]) }));

  return (
    <div className="u-stack">
      <UiInlineAlert tone={UiTone.Info} icon={IconName.Shield}>{t('portalGroups.rule')}</UiInlineAlert>
      {canApprove && pending.length > 0 && <UiInlineAlert tone={UiTone.Warning}>{t('portalGroups.pendingForYou', { count: pending.length })}</UiInlineAlert>}
      {pending.length > 0 && (
        <UiInlineAlert tone={UiTone.Info} icon={IconName.Inbox}>
          {t('wiring.portal.inInbox')}{' '}
          <UiButton to={RoutePath.Approvals} variant={UiButtonVariant.Ghost} icon={IconName.ArrowEnd}>{t('nav.approvals')}</UiButton>
        </UiInlineAlert>
      )}
      {canEdit && !canApprove && <p className="u-muted">{t('portalGroups.editHint')}</p>}
      {!canEdit && !canApprove && <p className="u-muted">{t('portalGroups.readHint')}</p>}

      <div className="portal-group-toolbar">
        {domainOptions.length > 1 && <UiDropdown label={t('portalGroups.domain')} options={domainOptions} emptyLabel={t('portalGroups.allDomains')} value={domain} onChange={setDomain} />}
        {canExport && (
          <div className="portal-group-toolbar__export">
            <UiDropdown label={t('portalGroups.reportFor')} options={portals.map((p) => ({ value: p.id, label: local(p.name) }))} emptyLabel={t('portalGroups.allPortals')} value={reportPortal} onChange={setReportPortal} />
            <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Download} onClick={exportReport}>{t('portalGroups.export')}</UiButton>
          </div>
        )}
      </div>

      <ul className="portal-group-legend" aria-label={t('portalGroups.legend')}>
        {Object.values(PortalGroupCellState).map((s) => (
          <li key={s} className={`portal-group-cell portal-group-cell--${s}`}>
            <UiIcon name={STATE[s].icon} /> {t(STATE[s].label)}
          </li>
        ))}
      </ul>

      {!rows.length ? (
        <UiEmptyState icon={IconName.Grid} text={t('portalGroups.empty')} />
      ) : (
        <div className="portal-group-grid" role="region" aria-labelledby={captionId} tabIndex={0}>
          <table className="portal-group-grid__table">
            <caption id={captionId} className="portal-group-grid__caption">{t('portalGroups.caption')}</caption>
            <thead>
              <tr>
                <th scope="col" className="portal-group-grid__corner">{t('portalGroups.action')}</th>
                {portals.map((portal) => (
                  <th key={portal.id} scope="col">
                    <span className="portal-group-grid__portal">{local(portal.name)}</span>
                    <UiBadge tone={portal.external ? UiTone.Warning : UiTone.Neutral}>{t(portal.external ? 'portalGroups.external' : 'portalGroups.internal')}</UiBadge>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody onKeyDown={onGridKey}>
              {rows.map((p, r) => (
                <tr key={p.key}>
                  <th scope="row" className="portal-group-grid__action">
                    <span>{local(p.name)}</span>
                    <UiTag>{p.key}</UiTag>
                    {exposureBadges(p)}
                  </th>
                  {portals.map((portal, c) => {
                    const state = portalGroupCellState(portal, p, entries);
                    const entry = entries.find((e) => e.portal === portal.id && e.permission === p.key);
                    const names = { action: local(p.name), portal: local(portal.name), state: t(STATE[state].label) };
                    const mine = !!entry?.requestedBy && entry.requestedBy === person?.id;
                    const editable = canEdit && state !== PortalGroupCellState.NotAllowed && (state !== PortalGroupCellState.Pending || mine);
                    const pendingItem = state === PortalGroupCellState.Pending && entry ? itemOf(entry) : undefined;
                    const approvable = canApprove && !!pendingItem && approvalAccess.canDecide(pendingItem) && !mine;
                    return (
                      <td key={portal.id} data-cell={`${r}:${c}`} className={`portal-group-cell portal-group-cell--${state}`}>
                        {editable ? (
                          <button
                            type="button"
                            className="portal-group-cell__toggle"
                            aria-pressed={state !== PortalGroupCellState.NotInGroup}
                            aria-label={t(state === PortalGroupCellState.NotInGroup ? 'portalGroups.cell.add' : state === PortalGroupCellState.Pending ? 'portalGroups.cell.withdraw' : 'portalGroups.cell.remove', names)}
                            onClick={() => toggle(portal, p, state)}
                          >
                            <UiIcon name={STATE[state].icon} />
                            <span aria-hidden="true">{t(STATE[state].label)}</span>
                          </button>
                        ) : (
                          <span className="portal-group-cell__text" title={state === PortalGroupCellState.NotAllowed ? t('portalGroups.notAllowedWhy') : undefined}>
                            <UiIcon name={STATE[state].icon} />
                            <span>{t(STATE[state].label)}</span>
                            {state === PortalGroupCellState.NotAllowed && <span className="u-visually-hidden">{t('portalGroups.notAllowedWhy')}</span>}
                          </span>
                        )}
                        {approvable && entry && (
                          <span className="portal-group-cell__decide">
                            <UiButton size={UiButtonSize.Sm} icon={IconName.Check} aria-label={t('portalGroups.cell.approve', names)} onClick={() => decide(entry, true)}>
                              {t('portalGroups.approve')}
                            </UiButton>
                            <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} icon={IconName.Close} aria-label={t('portalGroups.cell.refuse', names)} onClick={() => decide(entry, false)}>
                              {t('portalGroups.refuse')}
                            </UiButton>
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
