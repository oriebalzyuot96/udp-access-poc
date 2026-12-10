import { useState } from 'react';
import { REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { AccountStatus } from '../../../core/data/enums/account-status.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { LifecycleKind } from '../../../core/data/enums/lifecycle-kind.enum';
import { Region } from '../../../core/data/enums/region.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiButton, UiButtonVariant, UiCard, UiDropdown, UiEmptyState, UiInlineAlert, UiKeyValue, UiSection, UiTone, useToast } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { lifecycleSteps } from '../utils/lifecycle-steps.util';

const PERSON_KINDS: LifecycleKind[] = [LifecycleKind.Joiner, LifecycleKind.Mover, LifecycleKind.Leaver, LifecycleKind.SaviyntRemoved, LifecycleKind.SaviyntGranted];
const KIND_LABEL: Record<LifecycleKind, TranslationKey> = {
  [LifecycleKind.Joiner]: 'lc.kind.joiner',
  [LifecycleKind.Mover]: 'lc.kind.mover',
  [LifecycleKind.Leaver]: 'lc.kind.leaver',
  [LifecycleKind.SaviyntRemoved]: 'lc.kind.removed',
  [LifecycleKind.SaviyntGranted]: 'lc.kind.granted',
  [LifecycleKind.Cutover]: 'lc.kind.cutover',
};
const KIND_HINT: Record<LifecycleKind, TranslationKey> = {
  [LifecycleKind.Joiner]: 'lc.hint.joiner',
  [LifecycleKind.Mover]: 'lc.hint.mover',
  [LifecycleKind.Leaver]: 'lc.hint.leaver',
  [LifecycleKind.SaviyntRemoved]: 'lc.hint.removed',
  [LifecycleKind.SaviyntGranted]: 'lc.hint.granted',
  [LifecycleKind.Cutover]: 'lc.hint.cutover',
};

/**
 * Identity events from DGE Entra ID and assignment events from Saviynt, played on one staff member to see what the UDP
 * does with them: joiner (AC-01), change of unit (UC-06, AS-ASG-11, AC-03, AC-UM-26), leaver and urgent leaver (UC-07,
 * AC-04, FR-EMG-04, AS-AC-16), a role removed in Saviynt (AC-19, AC-15) and a requested role approved in Saviynt
 * (AC-02, AS-SAV-01). Each event changes the session’s data and is audited.
 */
export function PersonLifecycle({ person }: { person: Person }) {
  const { t, local, formatDateTime } = useI18n();
  const { can } = usePermission();
  const { notify } = useToast();
  const { person: me } = useSession();
  const { data, lifecycle, roles, sel, dispatch } = useAccessStore();
  const [kind, setKind] = useState<LifecycleKind>(LifecycleKind.Mover);
  const [region, setRegion] = useState('');
  const [urgent, setUrgent] = useState('no');
  const [assignmentId, setAssignmentId] = useState('');
  const [roleId, setRoleId] = useState('');
  if (!me || me.id === person.id || person.population !== UserPopulation.Staff || !can(PageKey.AdminPeople, ActionType.Suspend)) return null;

  const left = person.accountStatus === AccountStatus.Disabled;
  const running = data.assignments.filter((a) => a.personId === person.id && a.status !== AssignmentStatus.Ended && (a.end === null || a.end >= sel.today));
  const grantable = roles.filter((r) => r.status === RoleStatus.Published && r.population === UserPopulation.Staff && (!person.homeDomain || r.domain === person.homeDomain) && !running.some((a) => a.roleId === r.id));
  const otherRegions = Object.values(Region).filter((r) => r !== person.region);
  const roleName = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };
  const personName = (id: string): string => { const p = sel.findPerson(id); return p ? local(p.name) : id; };
  const chosenRole = (roleId ? sel.findRole(roleId) : undefined) ?? grantable[0];
  const firstRegion = otherRegions[0];
  const firstRunning = running[0];
  const conflicts = chosenRole ? data.conflicts.filter((c) => c.first === chosenRole.id || c.second === chosenRole.id) : [];
  const history = lifecycle.filter((e) => e.personId === person.id).slice().reverse();
  const at = new Date().toISOString();

  const play = (): void => {
    const base = { kind, personId: person.id, actorId: me.id, at };
    if (kind === LifecycleKind.Mover) {
      const to = (region || firstRegion) as Region;
      dispatch({ type: StoreAction.Lifecycle, event: { ...base, fromRegion: person.region ?? undefined, toRegion: to } });
    } else if (kind === LifecycleKind.Leaver) {
      dispatch({ type: StoreAction.Lifecycle, event: { ...base, urgent: urgent === 'yes' } });
    } else if (kind === LifecycleKind.SaviyntRemoved) {
      const id = assignmentId || firstRunning?.id;
      if (!id) return;
      dispatch({ type: StoreAction.Lifecycle, event: { ...base, assignmentId: id } });
    } else {
      const role = chosenRole;
      if (!role) return;
      dispatch({ type: StoreAction.Lifecycle, event: { ...base, roleId: role.id, region: person.region ?? undefined, approvedBy: kind === LifecycleKind.SaviyntGranted ? role.owner : undefined } });
    }
    notify(t('lc.played', { event: t(KIND_LABEL[kind]), name: local(person.name) }), UiTone.Success);
    setAssignmentId('');
    setRoleId('');
  };

  const blocked =
    left ||
    (kind === LifecycleKind.SaviyntRemoved && running.length === 0) ||
    ((kind === LifecycleKind.SaviyntGranted || kind === LifecycleKind.Joiner) && grantable.length === 0) ||
    (kind === LifecycleKind.Mover && !person.region);

  return (
    <UiSection card icon={IconName.Rotate} title={t('lc.title')} lead={t('lc.lead')} collapsible defaultOpen={false} toggleLabel={(open) => t(open ? 'common.hide' : 'common.show')}>
      <AidLabel kind={AidKind.Demo} text={t('lc.aid')} />
      {left && <UiInlineAlert tone={UiTone.Warning}>{t('lc.left', { name: local(person.name) })}</UiInlineAlert>}
      <div className="u-cluster">
        <UiDropdown label={t('lc.event')} value={kind} onChange={(v) => setKind(v as LifecycleKind)} options={PERSON_KINDS.map((k) => ({ value: k, label: t(KIND_LABEL[k]) }))} />
        {kind === LifecycleKind.Mover && (
          <UiDropdown label={t('lc.toRegion')} value={region || firstRegion || ''} onChange={setRegion} options={otherRegions.map((r) => ({ value: r, label: t(REGION_LABEL[r]) }))} />
        )}
        {kind === LifecycleKind.Leaver && (
          <UiDropdown label={t('lc.urgency')} value={urgent} onChange={setUrgent} options={[{ value: 'no', label: t('lc.urgency.normal') }, { value: 'yes', label: t('lc.urgency.urgent') }]} />
        )}
        {kind === LifecycleKind.SaviyntRemoved && firstRunning && (
          <UiDropdown label={t('lc.assignment')} value={assignmentId || firstRunning.id} onChange={setAssignmentId} options={running.map((a) => ({ value: a.id, label: roleName(a.roleId) }))} />
        )}
        {(kind === LifecycleKind.SaviyntGranted || kind === LifecycleKind.Joiner) && chosenRole && (
          <UiDropdown label={t('lc.role')} value={chosenRole.id} onChange={setRoleId} options={grantable.map((r) => ({ value: r.id, label: local(r.name) }))} />
        )}
      </div>
      <p className="u-muted">{t(KIND_HINT[kind])}</p>
      {kind === LifecycleKind.SaviyntGranted && chosenRole && (
        <UiKeyValue
          items={[
            { id: 'name', label: t('lc.entitlement.name'), value: local(chosenRole.name) },
            { id: 'owner', label: t('lc.entitlement.owner'), value: personName(chosenRole.owner) },
            { id: 'conflicts', label: t('lc.entitlement.conflicts'), value: conflicts.length ? conflicts.map((c) => local(c.name)).join(' · ') : t('lc.entitlement.noConflicts') },
          ]}
        />
      )}
      <div className="u-cluster">
        <UiButton icon={IconName.Play} onClick={play} disabled={blocked}>{t('lc.play')}</UiButton>
        {can(PageKey.AdminSimulator) && (
          <UiButton to={`${RoutePath.Simulator}?person=${encodeURIComponent(person.id)}`} icon={IconName.Flask} variant={UiButtonVariant.Secondary}>{t('lc.tryNext')}</UiButton>
        )}
      </div>
      {history.length === 0 ? (
        <UiEmptyState icon={IconName.Clock} text={t('lc.none')} />
      ) : (
        history.map((e) => (
          <UiCard key={e.id}>
            <p><strong>{t(KIND_LABEL[e.kind])}</strong> · {formatDateTime(e.at)} · {t('lc.by', { name: personName(e.actorId) })}</p>
            <ol className="u-stack">
              {lifecycleSteps(e, data, { t, local, formatDateTime, roleName, personName }).map((s, i) => (
                <li key={i}>{s.text} <span className="u-muted">({s.when})</span></li>
              ))}
            </ol>
          </UiCard>
        ))
      )}
    </UiSection>
  );
}
