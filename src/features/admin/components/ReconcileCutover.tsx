import { Fragment, useState } from 'react';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { AssignmentSource } from '../../../core/data/enums/assignment-source.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { LifecycleKind } from '../../../core/data/enums/lifecycle-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { SuspendReason } from '../../../core/data/enums/suspend-reason.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { addBusinessDays } from '../../../core/data/utils/add-business-days.util';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiDropdown, UiSection, UiTable, UiTone, useToast } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { SAVIYNT_CUTOVER_MATCHES } from '../constants/saviynt-cutover.constants';
import { SaviyntDomainMode } from '../enums/saviynt-domain-mode.enum';
import type { SaviyntDomain } from '../interfaces/saviynt-domain.interface';

const DEADLINE_DAYS = 10;

/**
 * The cut-over of a domain from the interim model to Saviynt (SRS-SS-AUTHZ AS-ASG-09, AS-ASG-10, AS-AC-14, FRS-UDP-UM
 * BR-UM-10, AC-UM-17, FR-GOV-10). Three states: interim, transition, Saviynt. An interim assignment Saviynt holds under
 * the same id carries on with no gap; one with no match is suspended, the approver and the manager are told, a Saviynt
 * request is opened, and it ends if it is not approved within ten working days.
 */
export function ReconcileCutover({ domains }: { domains: SaviyntDomain[] }) {
  const { t, local, formatDate } = useI18n();
  const { can } = usePermission();
  const { notify } = useToast();
  const { person: me } = useSession();
  const { data, lifecycle, sel, dispatch } = useAccessStore();
  const interim = domains.filter((d) => d.mode === SaviyntDomainMode.Interim);
  const [domain, setDomain] = useState(interim[0]?.domain ?? '');

  const cutovers = lifecycle.filter((e) => e.kind === LifecycleKind.Cutover);
  const done = (d: string) => cutovers.find((e) => e.domain === d);
  const chosen = interim.find((d) => d.domain === domain) ?? interim[0];
  if (!chosen) return null;
  const event = done(chosen.domain);
  const inDomain = (a: Assignment): boolean => sel.findPerson(a.personId)?.homeDomain === chosen.domain;
  const rows = event
    ? data.assignments.filter((a) => inDomain(a) && ((event.matched ?? []).includes(a.id) || (a.suspendedReason === SuspendReason.UnmatchedAtCutover && a.checkedAt === event.at)))
    : data.assignments.filter((a) => inDomain(a) && a.source === AssignmentSource.Interim && a.status !== AssignmentStatus.Ended);
  const name = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const role = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };
  const deadline = event ? addBusinessDays(event.at, DEADLINE_DAYS) : '';
  const states = [
    { id: 'interim', label: t('cutover.state.interim'), on: !event },
    { id: 'transition', label: t('cutover.state.transition'), on: false },
    { id: 'saviynt', label: t('cutover.state.saviynt'), on: !!event },
  ];

  const run = (): void => {
    if (!me) return;
    const matched = rows.filter((a) => SAVIYNT_CUTOVER_MATCHES.includes(a.id)).map((a) => a.id);
    dispatch({ type: StoreAction.Lifecycle, event: { kind: LifecycleKind.Cutover, personId: '', actorId: me.id, at: new Date().toISOString(), domain: chosen.domain, matched } });
    notify(t('cutover.done', { domain: t(DOMAIN_LABEL[chosen.domain]) }), UiTone.Success);
  };

  return (
    <UiSection card icon={IconName.Rotate} title={t('cutover.title')} lead={t('cutover.lead')}>
      <AidLabel kind={AidKind.Demo} text={t('cutover.aid')} />
      <div className="u-cluster">
        <UiDropdown label={t('cutover.domain')} value={chosen.domain} onChange={setDomain} options={interim.map((d) => ({ value: d.domain, label: `${t(DOMAIN_LABEL[d.domain])} · ${formatDate(d.date)}` }))} />
        {!event && can(PageKey.AdminReports, ActionType.Reconcile) && <UiButton icon={IconName.Play} onClick={run}>{t('cutover.run')}</UiButton>}
      </div>
      <ol className="u-cluster" aria-label={t('cutover.states')}>
        {states.map((s, i) => (
          <Fragment key={s.id}>
            <li><UiBadge tone={s.on ? UiTone.Success : UiTone.Neutral}>{`${i + 1}. ${s.label}`}</UiBadge></li>
          </Fragment>
        ))}
      </ol>
      <p className="u-muted">{t(event ? 'cutover.after' : 'cutover.before')}</p>
      {rows.length === 0 ? <p className="u-muted">{t('cutover.empty')}</p> : <UiTable<Assignment>
        caption={t('cutover.table')}
        rows={rows}
        rowKey={(a) => a.id}
        columns={[
          { id: 'id', header: t('cutover.col.id'), rowHeader: true, cell: (a) => <bdi dir="ltr">{a.id}</bdi> },
          { id: 'who', header: t('cutover.col.person'), primary: true, cell: (a) => name(a.personId) },
          { id: 'role', header: t('cutover.col.role'), cell: (a) => role(a.roleId) },
          {
            id: 'result',
            header: t('cutover.col.result'),
            cell: (a) => {
              if (!event) return SAVIYNT_CUTOVER_MATCHES.includes(a.id) ? t('cutover.willMatch') : t('cutover.willSuspend');
              if (a.status === AssignmentStatus.Suspended) {
                return (
                  <>
                    <UiBadge tone={UiTone.Warning}>{t('cutover.suspended')}</UiBadge>{' '}
                    {t('cutover.suspendedText', { approver: name(a.approvedBy ?? ''), date: formatDate(deadline) })}
                  </>
                );
              }
              return <><UiBadge tone={UiTone.Success}>{t('cutover.matched')}</UiBadge> {t('cutover.matchedText')}</>;
            },
          },
        ]}
      />}
    </UiSection>
  );
}
