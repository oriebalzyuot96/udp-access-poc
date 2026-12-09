import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useAppearance } from '../../../core/appearance/providers/AppearanceProvider';
import { SoundCue } from '../../../core/appearance/enums/sound-cue.enum';
import { PERM_MANAGE_ROLES, useHeldPermissions } from '../../../core/authz/hooks/access.hooks';
import { DOMAIN_LABEL, ROLE_STATUS_LABEL, ROLE_STATUS_TONE } from '../../../core/authz/constants/labels.constants';
import { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { nowIso, useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page, PageSplit } from '../../layout/components/Page';
import {
IconName,
UiEmptyState,
UiBadge,
UiButton,
UiButtonVariant,
UiCheckboxCard,
UiInlineAlert,
UiInput,
UiKeyValue,
UiSection,
UiSegmented,
UiSelect,
UiTag,
UiTone,
useToast,
} from '../../../shared/ui';

const BUILDABLE_DOMAINS = [Domain.AnimalHealth, Domain.Licensing, Domain.Inspection];

const emptyRole = (): Role => ({
  id: '',
  domain: Domain.AnimalHealth,
  name: { en: '', ar: '' },
  version: 1,
  status: RoleStatus.Draft,
  population: UserPopulation.Staff,
  tasks: [],
  extra: [],
  createdBy: '',
});

/** Wireframe B-13: a role is built from business tasks; its permissions follow from the tasks. */
export function RoleBuilderPage() {
  const { t, local } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, sel, dispatch } = useAccessStore();
  const { person } = useSession();
  const { notify } = useToast();
  const { cue } = useAppearance();
  const canManage = useHeldPermissions(person).has(PERM_MANAGE_ROLES);
  const existing = id ? sel.findRole(id) : undefined;
  const [draft, setDraft] = useState<Role>(() => existing ?? emptyRole());
  const [touched, setTouched] = useState(false);

  const isNew = !existing;
  const readOnly = !canManage || existing?.status === RoleStatus.Submitted;
  const permissions = sel.rolePermissions(draft);
  const conflicts = data.conflicts.filter((c) => permissions.includes(c.first) && permissions.includes(c.second));
  const tasks = data.tasks.filter((task) => task.domain === draft.domain || task.domain === Domain.Platform);
  const nameError = (value: string): string | null => (touched && !value.trim() ? t('builder.nameError') : null);
  const invalid = !draft.name.en.trim() || !draft.name.ar.trim() || draft.tasks.length === 0;

  const toggleTask = (taskId: string, on: boolean): void =>
    setDraft((d) => ({ ...d, tasks: on ? [...d.tasks, taskId] : d.tasks.filter((x) => x !== taskId) }));

  const submit = (): void => {
    setTouched(true);
    if (invalid || !person) {
      cue(SoundCue.Error);
      return;
    }
    const role: Role = isNew
      ? { ...draft, id: `r-${draft.domain}-${Date.now().toString(36)}`, createdBy: person.id }
      : { ...draft, version: draft.status === RoleStatus.Published ? draft.version + 1 : draft.version };
    dispatch({ type: StoreAction.SubmitRole, role, actorId: person.id, at: nowIso() });
    cue(SoundCue.Success);
    notify(t('builder.submitted', { name: local(role.name) }), UiTone.Success);
    navigate(RoutePath.Approvals);
  };

  // Nothing to show on a blank form the reader may not fill: say so, and say what to ask for.
  if (isNew && !canManage) {
    return (
      <Page title={t('builder.newTitle')} lead={t('builder.lead')} source="Wireframe B-13">
        <UiEmptyState
          icon={IconName.Lock}
          title={t('builder.noCreate.title')}
          text={t('builder.noCreate.text', { permission: PERM_MANAGE_ROLES })}
          action={<UiButton to={RoutePath.Roles} variant={UiButtonVariant.Secondary}>{t('builder.noCreate.back')}</UiButton>}
        />
      </Page>
    );
  }

  return (
    <Page
      title={isNew ? t('builder.newTitle') : local(draft.name)}
      lead={t('builder.lead')}
      source="Wireframe B-13"
      actions={existing ? <UiBadge tone={ROLE_STATUS_TONE[existing.status]}>{`${t(ROLE_STATUS_LABEL[existing.status])} · v${existing.version}`}</UiBadge> : undefined}
    >
      {readOnly && <UiInlineAlert icon={IconName.Lock}>{t(canManage ? 'builder.readOnly.submitted' : 'builder.readOnly.permission')}</UiInlineAlert>}
      <PageSplit>
        <UiSection title={t('builder.details')} icon={IconName.Layers} card>
          <UiInput label={t('builder.nameEn')} lang="en" dir="ltr" required readOnly={readOnly} value={draft.name.en} error={nameError(draft.name.en)}
            onChange={(en) => setDraft((d) => ({ ...d, name: { ...d.name, en } }))} />
          <UiInput label={t('builder.nameAr')} lang="ar" dir="rtl" required readOnly={readOnly} value={draft.name.ar} error={nameError(draft.name.ar)}
            onChange={(ar) => setDraft((d) => ({ ...d, name: { ...d.name, ar } }))} />
          {isNew && !readOnly ? (
            <UiSelect
              label={t('roles.domain')}
              value={draft.domain}
              onChange={(v) => setDraft((d) => ({ ...d, domain: v as Domain, tasks: [] }))}
              options={BUILDABLE_DOMAINS.map((d) => ({ value: d, label: t(DOMAIN_LABEL[d]) }))}
            />
          ) : (
            <UiKeyValue items={[{ id: 'domain', label: t('roles.domain'), value: t(DOMAIN_LABEL[draft.domain]) }]} />
          )}
          <span className="ui-field__label">{t('roles.population')}</span>
          <UiSegmented
            label={t('roles.population')}
            value={draft.population}
            disabled={readOnly}
            onChange={(population) => setDraft((d) => ({ ...d, population }))}
            options={[
              { value: UserPopulation.Staff, label: t('population.staff') },
              { value: UserPopulation.Customer, label: t('population.customer') },
            ]}
          />
        </UiSection>

        <div className="u-stack">
          <UiSection title={t('builder.tasks')} icon={IconName.List} lead={t('builder.tasksLead')} card>
            <ul className="u-stack">
              {tasks.map((task) => (
                <li key={task.id}>
                  <UiCheckboxCard
                    label={local(task.name)}
                    meta={<><UiTag>{task.id}</UiTag> · {t('builder.needs', { count: task.requires.length })}</>}
                    checked={draft.tasks.includes(task.id)}
                    disabled={readOnly}
                    onChange={(on) => toggleTask(task.id, on)}
                  />
                </li>
              ))}
            </ul>
            {touched && draft.tasks.length === 0 && <UiInlineAlert tone={UiTone.Danger} live>{t('builder.tasksError')}</UiInlineAlert>}
          </UiSection>

          <UiSection title={t('builder.result', { count: permissions.length })} icon={IconName.Shield} card live>
            {permissions.length === 0 ? (
              <p className="u-muted">{t('builder.resultEmpty')}</p>
            ) : (
              <ul className="u-cluster">{permissions.map((k) => <li key={k}><UiTag>{k}</UiTag></li>)}</ul>
            )}
            {conflicts.map((c) => (
              <UiInlineAlert key={c.id} tone={UiTone.Warning}>{t('builder.conflict', { id: c.id, rule: local(c.name) })}</UiInlineAlert>
            ))}
          </UiSection>

          {!readOnly && (
            <>
              <div className="u-cluster">
                <UiButton icon={IconName.ArrowEnd} onClick={submit}>{t('builder.submit')}</UiButton>
                <UiButton variant={UiButtonVariant.Ghost} to={RoutePath.Roles}>{t('common.cancel')}</UiButton>
              </div>
              <p className="u-muted">{t('builder.makerChecker')}</p>
            </>
          )}
        </div>
      </PageSplit>
    </Page>
  );
}
