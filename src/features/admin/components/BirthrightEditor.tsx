import { useState } from 'react';
import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiCheckbox, UiDropdown, UiInlineAlert, UiSection, UiTone } from '../../../shared/ui';
import { BirthrightScope } from '../enums/birthright-scope.enum';
import type { BirthrightDraft } from '../interfaces/birthright-draft.interface';
import type { BirthrightUnit } from '../interfaces/birthright-unit.interface';
import { BIRTHRIGHT_SCOPE_LABEL } from '../constants/birthright-labels.constants';

const GRADES = [6, 7, 8, 9, 10, 11, 12, 13, 14];

/**
 * The editor of a draft version (AS-BRT-01, 02): designation, minimum grade, unit (with or without the units
 * below) and the roles granted with their scope. Only published staff roles of the rule's own domain are offered.
 */
export function BirthrightEditor({ initial, domains, units, onSave }: {
  initial: BirthrightDraft;
  /** The domains the maker may write rules for; the choice shows only when there is more than one. */
  domains: Domain[];
  units: BirthrightUnit[];
  onSave: (draft: BirthrightDraft) => void;
}) {
  const { t, local } = useI18n();
  const { data, roles } = useAccessStore();
  const [draft, setDraft] = useState<BirthrightDraft>(initial);
  const [touched, setTouched] = useState(false);

  const designations = new Map<string, { en: string; ar: string }>();
  for (const p of data.people) if (p.population === UserPopulation.Staff) designations.set(p.title.en, p.title);
  if (initial.title.en) designations.set(initial.title.en, initial.title);

  const domainRoles = roles.filter((r) => r.domain === draft.domain && r.status === RoleStatus.Published && r.population === UserPopulation.Staff);
  const errors = {
    title: !draft.title.en,
    unit: !draft.unitId,
    grants: draft.grants.length === 0,
  };
  const valid = !errors.title && !errors.unit && !errors.grants;

  const toggleRole = (roleId: string, on: boolean): void =>
    setDraft((d) => ({ ...d, grants: on ? [...d.grants, { roleId, scope: BirthrightScope.OwnUnit }] : d.grants.filter((g) => g.roleId !== roleId) }));
  const setScope = (roleId: string, scope: BirthrightScope): void =>
    setDraft((d) => ({ ...d, grants: d.grants.map((g) => (g.roleId === roleId ? { ...g, scope } : g)) }));

  const save = (): void => {
    setTouched(true);
    if (valid) onSave(draft);
  };

  return (
    <UiSection card icon={IconName.Edit} title={t('birthright.editor')}>
      <div className="u-stack">
        {domains.length > 1 && (
          <UiDropdown
            label={t('birthright.domain')}
            value={draft.domain}
            onChange={(v) => setDraft((d) => ({ ...d, domain: v as Domain, grants: [] }))}
            options={domains.map((d) => ({ value: d, label: t(DOMAIN_LABEL[d]) }))}
          />
        )}
        <UiDropdown
          label={t('birthright.designation')}
          value={draft.title.en}
          emptyLabel={t('birthright.designationPick')}
          onChange={(v) => setDraft((d) => ({ ...d, title: designations.get(v) ?? { en: '', ar: '' } }))}
          options={[...designations.values()].map((title) => ({ value: title.en, label: local(title) }))}
        />
        {touched && errors.title && <UiInlineAlert tone={UiTone.Danger} live>{t('birthright.designationError')}</UiInlineAlert>}
        <UiDropdown
          label={t('birthright.minGrade')}
          value={draft.minGrade === null ? '' : String(draft.minGrade)}
          emptyLabel={t('birthright.anyGrade')}
          onChange={(v) => setDraft((d) => ({ ...d, minGrade: v ? Number(v) : null }))}
          options={GRADES.map((g) => ({ value: String(g), label: t('birthright.grade', { grade: g }) }))}
        />
        <UiDropdown
          label={t('birthright.unit')}
          value={draft.unitId}
          emptyLabel={t('birthright.unitPick')}
          onChange={(v) => setDraft((d) => ({ ...d, unitId: v }))}
          options={units.map((u) => ({ value: u.id, label: local(u.name) }))}
        />
        {touched && errors.unit && <UiInlineAlert tone={UiTone.Danger} live>{t('birthright.unitError')}</UiInlineAlert>}
        <UiCheckbox label={t('birthright.includeBelow')} checked={draft.includeBelow} onChange={(on) => setDraft((d) => ({ ...d, includeBelow: on }))} />

        <fieldset className="u-stack">
          <legend>{t('birthright.rolesGranted')}</legend>
          <p className="u-muted">{t('birthright.rolesLead')}</p>
          {domainRoles.length === 0 && <p className="u-muted">{t('birthright.noRoles')}</p>}
          {domainRoles.map((role) => {
            const grant = draft.grants.find((g) => g.roleId === role.id);
            return (
              <div key={role.id} className="u-stack">
                <UiCheckbox label={t('birthright.roleVersion', { name: local(role.name), version: role.version })} checked={!!grant} onChange={(on) => toggleRole(role.id, on)} />
                {grant && (
                  <UiDropdown
                    label={t('birthright.scope')}
                    value={grant.scope}
                    onChange={(v) => setScope(role.id, v as BirthrightScope)}
                    options={Object.values(BirthrightScope).map((s) => ({ value: s, label: t(BIRTHRIGHT_SCOPE_LABEL[s]) }))}
                  />
                )}
              </div>
            );
          })}
          {touched && errors.grants && <UiInlineAlert tone={UiTone.Danger} live>{t('birthright.rolesError')}</UiInlineAlert>}
        </fieldset>

        <div className="u-cluster">
          <UiButton icon={IconName.Check} onClick={save}>{t('birthright.save')}</UiButton>
        </div>
      </div>
    </UiSection>
  );
}
