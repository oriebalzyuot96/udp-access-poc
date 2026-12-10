import { RoleCompositeCoverage } from './RoleCompositeCoverage';
import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useAppearance } from '../../../core/appearance/providers/AppearanceProvider';
import { SoundCue } from '../../../core/appearance/enums/sound-cue.enum';
import { AdminRole } from '../../../core/authz/enums/admin-role.enum';
import { DOMAIN_LABEL, ROLE_STATUS_LABEL, ROLE_STATUS_TONE } from '../../../core/authz/constants/labels.constants';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page, PageSplit } from '../../layout/components/Page';
import {
  IconName,
  UiBadge,
  UiButton,
  UiButtonVariant,
  UiCheckbox,
  UiTreeSelect,
  type UiTreeNode,
  UiDropdown,
  UiEmptyState,
  UiInlineAlert,
  UiInput,
  UiKeyValue,
  UiSection,
  UiSegmented,
  UiTag,
  UiTextarea,
  UiTone,
  useToast,
} from '../../../shared/ui';
import { ROLE_OWNERSHIP_POLICY_ID } from '../constants/role-ownership-policy.constants';
import { ROLE_TEMPLATES } from '../constants/role-templates.constants';
import { useRoleAccess } from '../hooks/use-role-access.hook';
import { analyzeRole } from '../utils/role-analysis.util';
import { roleHolders } from '../utils/role-holders.util';
import { blankRole, roleFromTemplate } from '../utils/role-template.util';
import { RoleChecksPanel } from './RoleChecksPanel';
import { RoleOpensSection } from './RoleOpensSection';
import { RolePermissionsSection } from './RolePermissionsSection';
import { useTreeLabels } from '../hooks/use-tree-labels.hook';

/** Build or change a role from business tasks, and see its permissions, risk, conflicts and screens before submitting. */
export function RoleBuilderForm() {
  const { t, local } = useI18n();
  const treeLabels = useTreeLabels();
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data, sel, roles, approvals } = useAccessStore();
  const { person } = useSession();
  const access = useRoleAccess();
  const actions = useApprovalActions();
  const { notify } = useToast();
  const { cue } = useAppearance();

  const existing = id ? sel.findRole(id) : undefined;
  const template = ROLE_TEMPLATES.find((x) => x.id === params.get('template'));
  const firstDomain = access.editable[0] ?? Domain.AnimalHealth;
  const [draft, setDraft] = useState<Role>(() =>
    existing ?? (template ? roleFromTemplate(template, firstDomain, data, person?.id ?? '') : blankRole(firstDomain, person?.id ?? '')),
  );
  const [tried, setTried] = useState(false);
  const analysis = useMemo(() => analyzeRole(draft, data), [draft, data]);

  const isNew = !existing;
  const editable = isNew ? access.canCreate : access.canEdit(existing) && existing.status === RoleStatus.Draft;
  const holders = existing ? roleHolders(existing, data, sel.today) : null;
  const platform = draft.domain === Domain.Platform;
  const staff = draft.population === UserPopulation.Staff;
  const openVersion = existing ? roles.find((r) => r.baseId === existing.id) : undefined;
  const itemFor = (status: ApprovalStatus) => approvals.find((a) => a.kind === ApprovalKind.RoleChange && a.subjectId === existing?.id && a.status === status);
  const waitingItem = itemFor(ApprovalStatus.Waiting);
  const changesItem = existing?.status === RoleStatus.Draft ? itemFor(ApprovalStatus.ChangesRequested) : undefined;
  const changesNote = changesItem?.history.filter((h) => h.note).at(-1)?.note;

  if (id && (!existing || !access.inScope(existing.domain))) {
    return <Page title={t('common.notFound')}><UiEmptyState icon={IconName.Alert} text={t('common.notFound.text')} /></Page>;
  }
  if (isNew && !access.canCreate) {
    return (
      <Page title={t('builder.newTitle')} lead={t('builder.lead')} source="Wireframe B-13">
        <UiEmptyState
          icon={IconName.Lock}
          title={t('builder.noCreate.title')}
          text={t('builder.noCreate.text2')}
          action={<UiButton to={RoutePath.Roles} variant={UiButtonVariant.Secondary}>{t('builder.noCreate.back')}</UiButton>}
        />
      </Page>
    );
  }

  // Customer roles on owned resources always carry the ownership policy (AS-OWN-06).
  const finalRole = (): Role =>
    analysis.ownershipRequired && !draft.policies.includes(ROLE_OWNERSHIP_POLICY_ID) ? { ...draft, policies: [ROLE_OWNERSHIP_POLICY_ID, ...draft.policies] } : draft;

  const update = (patch: Partial<Role>): void => setDraft((d) => ({ ...d, ...patch }));

  const toggleScope = (kind: ScopeKind, on: boolean): void =>
    setDraft((d) => ({ ...d, scopeTypes: on ? [...d.scopeTypes, kind] : d.scopeTypes.filter((x) => x !== kind) }));
  const togglePolicy = (policyId: string, on: boolean): void =>
    setDraft((d) => ({ ...d, policies: on ? [...d.policies, policyId] : d.policies.filter((x) => x !== policyId) }));
  const changeDomain = (domain: Domain): void => {
    const fresh = template ? roleFromTemplate(template, domain, data, draft.owner) : blankRole(domain, draft.owner);
    setDraft((d) => ({ ...fresh, name: template ? fresh.name : d.name, summary: d.summary }));
  };
  const removePermission = (key: string): void => {
    const gone = analysis.lines.find((l) => l.key === key)?.tasks ?? [];
    setDraft((d) => ({
      ...d,
      tasks: d.tasks.filter((x) => !gone.some((g) => g.id === x)),
      extra: d.extra.filter((k) => k !== key),
      reasons: d.reasons.filter((r) => r.permission !== key),
    }));
    notify(gone.length ? t('builder.removed.withTasks', { key, tasks: gone.map((g) => local(g.name)).join(t('common.listSeparator')) }) : t('builder.removed', { key }), UiTone.Info);
  };
  const addDirect = (key: string, reason: string): void =>
    setDraft((d) => ({ ...d, extra: [...d.extra, key], reasons: [...d.reasons.filter((r) => r.permission !== key), { permission: key, note: { en: reason, ar: reason } }] }));

  const nameMissing = !draft.name.en.trim() || !draft.name.ar.trim();
  const errors: TranslationKey[] = [
    ...(nameMissing ? (['builder.nameError'] as const) : []),
    ...(draft.tasks.length === 0 ? (['builder.tasksError'] as const) : []),
    ...(staff && draft.scopeTypes.length === 0 ? (['builder.error.scope'] as const) : []),
    ...(!draft.owner ? (['builder.error.owner'] as const) : []),
    ...(analysis.sameHolder.length ? (['builder.error.sameHolder'] as const) : []),
    ...(analysis.lines.some((l) => l.foreign) ? (['builder.error.foreign'] as const) : []),
    ...(analysis.missingReasons.length ? (['builder.error.reasons'] as const) : []),
  ];

  const saveDraft = (): void => {
    setTried(true);
    if (nameMissing) {
      cue(SoundCue.Error);
      return;
    }
    const saved = actions.saveRoleDraft(finalRole());
    if (!saved) return;
    cue(SoundCue.Success);
    notify(t('builder.saved', { name: local(saved.name) }), UiTone.Success);
    if (isNew) navigate(routeTo(RoutePath.Role, { id: saved.id }), { replace: true });
  };

  const submit = (): void => {
    setTried(true);
    if (errors.length) {
      cue(SoundCue.Error);
      return;
    }
    const role = finalRole();
    const approval = actions.submitRole(role, {
      risk: analysis.risk,
      infoSec: analysis.infoSec,
      ownerDomains: analysis.ownerDomains,
      peopleAffected: holders?.total ?? 0,
      changes: analysis.tasks.map((task) => ({ en: `Task “${task.name.en}”`, ar: `المهمة «${task.name.ar}»` })),
    });
    if (!approval) return;
    cue(SoundCue.Success);
    notify(t('builder.submitted2', { name: local(role.name), id: approval.id }), UiTone.Success);
    navigate(routeTo(RoutePath.Approval, { id: approval.id }));
  };

  const startVersion = (): void => {
    if (!existing) return;
    const next = openVersion?.id ?? actions.newRoleVersion(existing.id);
    if (!next) return;
    if (!openVersion) notify(t('roles.versionStarted', { name: local(existing.name), version: existing.version + 1 }), UiTone.Info);
    navigate(routeTo(RoutePath.Role, { id: next }));
  };

  const owners = data.people.filter((p) => {
    if (p.population !== UserPopulation.Staff || !p.adminRole) return false;
    if (platform) return p.adminRole === AdminRole.PlatformAdmin || p.adminRole === AdminRole.InfoSec;
    return (p.adminRole === AdminRole.DomainAdmin || p.adminRole === AdminRole.DomainOwner) && (p.adminDomains ?? []).includes(draft.domain);
  });
  const ownerOptions = owners.some((p) => p.id === draft.owner) || !draft.owner ? owners : [...owners, ...data.people.filter((p) => p.id === draft.owner)];
  const tasks = data.tasks.filter((task) => platform || task.domain === draft.domain || task.domain === Domain.Platform);
  // Domain → business task → the permissions it brings (shown, not picked one by one: AS-TSK-06/07).
  const taskTree: UiTreeNode[] = [...new Set((editable ? tasks : analysis.tasks).map((x) => x.domain))].map((domain) => ({
    id: `domain:${domain}`,
    label: <strong>{t(DOMAIN_LABEL[domain])}</strong>,
    text: t(DOMAIN_LABEL[domain]),
    children: (editable ? tasks : analysis.tasks).filter((x) => x.domain === domain).map((task) => ({
      id: task.id,
      label: local(task.name),
      text: `${local(task.name)} ${task.id}`,
      meta: t('builder.needs', { count: task.requires.length }),
      children: task.requires.map((key) => {
        const perm = data.permissions.find((x) => x.key === key);
        return { id: `${task.id}>${key}`, readonly: true, label: perm ? local(perm.name) : key, text: `${perm ? local(perm.name) : ''} ${key}` };
      }),
    })),
  }));
  const policyRows = [
    ...analysis.attachable.map((p) => ({ id: p.id, name: local(p.name) })),
    ...draft.policies.filter((pid) => pid !== ROLE_OWNERSHIP_POLICY_ID && !analysis.attachable.some((p) => p.id === pid)).map((pid) => ({ id: pid, name: pid })),
  ];

  return (
    <Page
      title={isNew ? t('builder.newTitle') : local(draft.name)}
      lead={template && isNew ? t('builder.fromTemplate', { template: t(template.label) }) : t('builder.lead2')}
      source="Wireframe B-13"
      actions={existing ? <UiBadge tone={ROLE_STATUS_TONE[existing.status]}>{`${t(ROLE_STATUS_LABEL[existing.status])} · v${existing.version}`}</UiBadge> : undefined}
    >
      {existing?.status === RoleStatus.Submitted && (
        <UiInlineAlert icon={IconName.Lock}>
          {t('builder.readOnly.submitted2')}{' '}
          {waitingItem && <UiButton to={routeTo(RoutePath.Approval, { id: waitingItem.id })} variant={UiButtonVariant.Ghost}>{t('builder.openApproval')}</UiButton>}
        </UiInlineAlert>
      )}
      {existing?.status === RoleStatus.Published && (
        <UiInlineAlert icon={IconName.Info}>
          {t(holders && holders.total > 0 ? 'builder.readOnly.publishedHolders' : 'builder.readOnly.published')}{' '}
          {access.canEdit(existing) && (
            <UiButton icon={IconName.Layers} variant={UiButtonVariant.Secondary} onClick={startVersion}>
              {openVersion ? t('roles.openVersion', { version: existing.version + 1 }) : t('roles.newVersion')}
            </UiButton>
          )}
        </UiInlineAlert>
      )}
      {existing?.status === RoleStatus.Retired && <UiInlineAlert icon={IconName.Lock}>{t('builder.readOnly.retired')}</UiInlineAlert>}
      {existing?.status === RoleStatus.Draft && !editable && <UiInlineAlert icon={IconName.Lock}>{t('builder.readOnly.permission')}</UiInlineAlert>}
      {changesItem && (
        <UiInlineAlert tone={UiTone.Warning}>{t('builder.changesRequested', { note: changesNote ? local(changesNote) : '' })}</UiInlineAlert>
      )}
      {existing?.baseId && <UiInlineAlert tone={UiTone.Info}>{t('builder.newVersionOf', { version: existing.version })}</UiInlineAlert>}

      <PageSplit>
        <div className="u-stack">
          <UiSection title={t('builder.details')} icon={IconName.Layers} card>
            <UiInput label={t('builder.nameEn')} placeholder={t('ph.roleNameEn')} lang="en" dir="ltr" required readOnly={!editable} value={draft.name.en}
              error={tried && !draft.name.en.trim() ? t('builder.nameError') : null} onChange={(en) => update({ name: { ...draft.name, en } })} />
            <UiInput label={t('builder.nameAr')} placeholder={t('ph.roleNameAr')} lang="ar" dir="rtl" required readOnly={!editable} value={draft.name.ar}
              error={tried && !draft.name.ar.trim() ? t('builder.nameError') : null} onChange={(ar) => update({ name: { ...draft.name, ar } })} />
            {editable ? (
              <>
                <UiTextarea label={t('builder.descriptionEn')} placeholder={t('ph.roleDescriptionEn')} value={draft.summary.en} rows={2} onChange={(en) => update({ summary: { ...draft.summary, en } })} />
                <UiTextarea label={t('builder.descriptionAr')} placeholder={t('ph.roleDescriptionAr')} value={draft.summary.ar} rows={2} onChange={(ar) => update({ summary: { ...draft.summary, ar } })} />
              </>
            ) : (
              <UiKeyValue items={[{ id: 'description', label: t('builder.description'), value: local(draft.summary) || '—' }]} />
            )}
            {isNew && access.editable.length > 1 ? (
              <UiDropdown label={t('roles.domain')} value={draft.domain} onChange={(v) => changeDomain(v as Domain)}
                options={access.editable.map((d) => ({ value: d, label: t(DOMAIN_LABEL[d]) }))} />
            ) : (
              <UiKeyValue items={[{ id: 'domain', label: t('roles.domain'), value: t(DOMAIN_LABEL[draft.domain]) }]} />
            )}
            {platform && editable ? (
              <UiSegmented
                label={t('roles.population')}
                value={draft.population}
                onChange={(population) => update({ population, scopeTypes: population === UserPopulation.Staff ? [ScopeKind.Region] : [] })}
                options={[
                  { value: UserPopulation.Customer, label: t('population.customer') },
                  { value: UserPopulation.Staff, label: t('population.staff') },
                ]}
              />
            ) : (
              <UiKeyValue items={[{ id: 'population', label: t('roles.population'), value: t(staff ? 'population.staff' : 'population.customer') }]} />
            )}
            {staff ? (
              <fieldset className="u-stack">
                <legend>{t('builder.scopeTypes')}</legend>
                {editable ? (
                  <>
                    <UiCheckbox label={t('scope.orgUnit')} checked={draft.scopeTypes.includes(ScopeKind.OrgUnit)} onChange={(on) => toggleScope(ScopeKind.OrgUnit, on)} />
                    <UiCheckbox label={t('builder.scope.region')} checked={draft.scopeTypes.includes(ScopeKind.Region)} onChange={(on) => toggleScope(ScopeKind.Region, on)} />
                    <UiCheckbox label={t('scope.sector')} checked={draft.scopeTypes.includes(ScopeKind.Sector)} onChange={(on) => toggleScope(ScopeKind.Sector, on)} />
                    <UiCheckbox label={t('builder.scope.everywhere')} checked={draft.scopeTypes.includes(ScopeKind.Everywhere)} onChange={(on) => toggleScope(ScopeKind.Everywhere, on)} />
                  </>
                ) : (
                  <p>{draft.scopeTypes.map((s) => t(s === ScopeKind.Everywhere ? 'builder.scope.everywhere' : s === ScopeKind.OrgUnit ? 'scope.orgUnit' : s === ScopeKind.Sector ? 'scope.sector' : 'builder.scope.region')).join(t('common.listSeparator')) || '—'}</p>
                )}
                {tried && draft.scopeTypes.length === 0 && <UiInlineAlert tone={UiTone.Danger} live>{t('builder.error.scope')}</UiInlineAlert>}
              </fieldset>
            ) : (
              <p className="u-muted">{t('builder.scope.customer')}</p>
            )}
            {editable ? (
              <UiDropdown label={t('roles.owner')} value={draft.owner} onChange={(owner) => update({ owner })}
                options={ownerOptions.map((p) => ({ value: p.id, label: local(p.name) }))} />
            ) : (
              <UiKeyValue items={[{ id: 'owner', label: t('roles.owner'), value: sel.findPerson(draft.owner) ? local(sel.findPerson(draft.owner)!.name) : '—' }]} />
            )}
          </UiSection>
          <RoleChecksPanel role={draft} analysis={analysis} holders={holders} />
        </div>

        <div className="u-stack">
          <UiSection title={t('builder.tasks')} icon={IconName.List} lead={t('builder.tasksLead2')} card>
            <UiTreeSelect
              label={t('builder.tasks')}
              nodes={taskTree}
              selected={draft.tasks}
              onChange={(next) => update({ tasks: next })}
              labels={treeLabels}
              disabled={!editable}
            />
            {tried && draft.tasks.length === 0 && <UiInlineAlert tone={UiTone.Danger} live>{t('builder.tasksError')}</UiInlineAlert>}
            <RoleCompositeCoverage taskIds={draft.tasks} />
          </UiSection>

          <RoleOpensSection analysis={analysis} />

          <RolePermissionsSection role={draft} analysis={analysis} editable={editable} onRemove={removePermission} onAddDirect={addDirect} />

          <UiSection title={t('builder.policies')} lead={t('builder.policies.lead')} icon={IconName.Sliders} card>
            {analysis.ownershipRequired && (
              <UiInlineAlert icon={IconName.Lock}>{t('builder.policy.ownershipLocked', { id: ROLE_OWNERSHIP_POLICY_ID })}</UiInlineAlert>
            )}
            {policyRows.length === 0 ? (
              <p className="u-muted">{t('builder.policies.none')}</p>
            ) : editable ? (
              <ul className="u-stack">
                {policyRows.map((p) => (
                  <li key={p.id}>
                    <UiCheckbox label={<>{p.name} <UiTag>{p.id}</UiTag></>} checked={draft.policies.includes(p.id)} onChange={(on) => togglePolicy(p.id, on)} />
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="u-cluster">{draft.policies.map((pid) => <li key={pid}><UiTag>{pid}</UiTag></li>)}</ul>
            )}
          </UiSection>

          {editable && (
            <>
              {tried && errors.length > 0 && (
                <UiInlineAlert tone={UiTone.Danger} live>
                  <ul>{errors.map((e) => <li key={e}>{t(e)}</li>)}</ul>
                </UiInlineAlert>
              )}
              <div className="u-cluster">
                <UiButton icon={IconName.Send} onClick={submit}>{t('builder.submit')}</UiButton>
                <UiButton icon={IconName.Download} variant={UiButtonVariant.Secondary} onClick={saveDraft}>{t('builder.saveDraft')}</UiButton>
                <UiButton variant={UiButtonVariant.Ghost} to={RoutePath.Roles}>{t('common.cancel')}</UiButton>
              </div>
              <p className="u-muted">{t('builder.makerChecker2')}</p>
            </>
          )}
        </div>
      </PageSplit>
    </Page>
  );
}
