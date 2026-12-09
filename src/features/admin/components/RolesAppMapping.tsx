import { useState } from 'react';
import { Link } from 'react-router';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiConfirmDialog, UiDropdown, UiSection, UiTable, UiTag, UiTone, useToast } from '../../../shared/ui';
import { UDP_APPS_MAPPING } from '../constants/udp-apps-mapping.constants';
import { useRoleAccess } from '../hooks/use-role-access.hook';

type MappingRow = (typeof UDP_APPS_MAPPING)[number];

/**
 * AS-APP-01 / AS-APP-02: the platform role each of the four applications gives its users, keyed by the udp_apps value.
 * The mapping is held in the Authorization Service and published in the bundle; a platform admin may only propose a
 * change, which waits for a checker (maker-checker).
 */
export function RolesAppMapping() {
  const { t, local } = useI18n();
  const { sel, roles, approvals } = useAccessStore();
  const { submitApproval } = useApprovalActions();
  const { notify } = useToast();
  const access = useRoleAccess();
  const mayPropose = access.canCreate && access.editable.includes(Domain.Platform);
  const [editing, setEditing] = useState<MappingRow | null>(null);
  const [target, setTarget] = useState('');

  const choices = roles.filter((r) => r.population === UserPopulation.Customer && r.status === RoleStatus.Published);
  const waiting = (value: string): boolean => approvals.some((a) => a.kind === ApprovalKind.AppMapping && a.subjectId === value && a.status === ApprovalStatus.Waiting);
  const roleName = (id: string): string => { const r = sel.findRole(id); return r ? local(r.name) : id; };

  const propose = (): void => {
    if (!editing || !target || target === editing.roleId) return setEditing(null);
    const next = sel.findRole(target);
    const item = submitApproval({
      kind: ApprovalKind.AppMapping,
      subjectId: editing.value,
      title: { en: `udp_apps “${editing.value}”: ${sel.findRole(editing.roleId)?.name.en ?? editing.roleId} → ${next?.name.en ?? target}`, ar: `udp_apps «${editing.value}»: ${sel.findRole(editing.roleId)?.name.ar ?? editing.roleId} ← ${next?.name.ar ?? target}` },
      domain: Domain.Platform,
      risk: Sensitivity.Medium,
      diff: [
        { change: DiffChange.Removed, text: { en: `${editing.value} → ${sel.findRole(editing.roleId)?.name.en ?? editing.roleId} v${editing.version}`, ar: `${editing.value} ← ${sel.findRole(editing.roleId)?.name.ar ?? editing.roleId} الإصدار ${editing.version}` } },
        { change: DiffChange.Added, text: { en: `${editing.value} → ${next?.name.en ?? target} v${next?.version ?? 1}`, ar: `${editing.value} ← ${next?.name.ar ?? target} الإصدار ${next?.version ?? 1}` } },
      ],
    });
    if (item) notify(t('roles.apps.proposed', { id: item.id }), UiTone.Success);
    setEditing(null);
  };

  return (
    <UiSection title={t('roles.apps.title')} icon={IconName.Grid} lead={t('roles.apps.lead')}>
      <UiTable<MappingRow>
        caption={t('roles.apps.title')}
        rows={UDP_APPS_MAPPING}
        rowKey={(m) => m.value}
        columns={[
          { id: 'value', header: t('roles.apps.col.value'), rowHeader: true, cell: (m) => <UiTag>{m.value}</UiTag> },
          { id: 'role', header: t('roles.apps.col.role'), primary: true, cell: (m) => <Link to={routeTo(RoutePath.Role, { id: m.roleId })}>{roleName(m.roleId)}</Link> },
          { id: 'version', header: t('roles.apps.col.version'), cell: (m) => `v${m.version}` },
          {
            id: 'change', header: t('roles.apps.col.change'),
            cell: (m) => waiting(m.value)
              ? <UiBadge tone={UiTone.Warning}>{t('roles.apps.waiting')}</UiBadge>
              : mayPropose
                ? <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.Edit} onClick={() => { setEditing(m); setTarget(m.roleId); }}>{t('roles.apps.propose')}</UiButton>
                : '—',
          },
        ]}
      />
      <UiConfirmDialog
        open={editing !== null}
        title={editing ? t('roles.apps.dialogTitle', { value: editing.value }) : ''}
        message={t('roles.apps.dialogLead')}
        confirmLabel={t('roles.apps.send')}
        confirmIcon={IconName.Send}
        cancelLabel={t('common.cancel')}
        onConfirm={propose}
        onCancel={() => setEditing(null)}
      >
        <UiDropdown label={t('roles.apps.col.role')} value={target} onChange={setTarget} options={choices.map((r) => ({ value: r.id, label: `${local(r.name)} · v${r.version}` }))} />
      </UiConfirmDialog>
    </UiSection>
  );
}
