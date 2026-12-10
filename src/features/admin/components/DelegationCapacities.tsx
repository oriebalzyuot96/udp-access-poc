import { useState } from 'react';
import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiConfirmDialog, UiDropdown, UiSection, UiTable, UiTone, useToast } from '../../../shared/ui';
import { DELEGATION_CAPACITIES } from '../constants/delegation-capacities.constants';

type CapacityRow = (typeof DELEGATION_CAPACITIES)[number];

/**
 * FR-EST-03 / FR-CU-09 / AS-OWN-08 / AS-DLG-09: the capacities a person can hold at an establishment, whether the
 * relation must carry an end date, and the platform role each gives. A change is proposed here and approved by a second
 * person on the approvals page.
 */
export function DelegationCapacities() {
  const { t, local } = useI18n();
  const { sel, roles, approvals } = useAccessStore();
  const { submitApproval } = useApprovalActions();
  const { can } = usePermission();
  const { notify } = useToast();
  const [editing, setEditing] = useState<CapacityRow | null>(null);
  const [target, setTarget] = useState('');
  const mayPropose = can(PageKey.AdminDelegations, ActionType.Edit);

  const choices = roles.filter((r) => r.population === UserPopulation.Customer && r.status === RoleStatus.Published);
  const roleName = (id: string, lang: 'en' | 'ar' | null = null): string => { const r = sel.findRole(id); return r ? (lang ? r.name[lang] : local(r.name)) : id; };
  const waiting = (id: string): boolean => approvals.some((a) => a.kind === ApprovalKind.CapacityMapping && a.subjectId === id && a.status === ApprovalStatus.Waiting);

  const propose = (): void => {
    if (!editing || !target || target === editing.roleId) return setEditing(null);
    const item = submitApproval({
      kind: ApprovalKind.CapacityMapping,
      subjectId: editing.id,
      title: { en: `Capacity “${editing.id}”: ${roleName(editing.roleId, 'en')} → ${roleName(target, 'en')}`, ar: `الصفة «${editing.id}»: ${roleName(editing.roleId, 'ar')} ← ${roleName(target, 'ar')}` },
      domain: Domain.Platform,
      risk: Sensitivity.Medium,
      diff: [
        { change: DiffChange.Removed, text: { en: `${editing.id} → ${roleName(editing.roleId, 'en')} v${editing.version}`, ar: `${editing.id} ← ${roleName(editing.roleId, 'ar')} الإصدار ${editing.version}` } },
        { change: DiffChange.Added, text: { en: `${editing.id} → ${roleName(target, 'en')}`, ar: `${editing.id} ← ${roleName(target, 'ar')}` } },
      ],
    });
    if (item) notify(t('capacity.proposed', { id: item.id }), UiTone.Success);
    setEditing(null);
  };

  return (
    <UiSection card icon={IconName.Grid} title={t('capacity.title')} lead={t('capacity.lead')}>
      <UiTable<CapacityRow>
        caption={t('capacity.title')}
        rows={DELEGATION_CAPACITIES}
        rowKey={(c) => c.id}
        columns={[
          { id: 'capacity', header: t('capacity.col.capacity'), rowHeader: true, primary: true, cell: (c) => t(c.label) },
          { id: 'role', header: t('capacity.col.role'), cell: (c) => `${roleName(c.roleId)} · v${c.version}` },
          { id: 'dated', header: t('capacity.col.dated'), cell: (c) => (c.dated ? t('capacity.dated.yes') : t('capacity.dated.no')) },
          {
            id: 'change', header: t('capacity.col.change'),
            cell: (c) => waiting(c.id)
              ? <UiBadge tone={UiTone.Warning}>{t('capacity.waiting')}</UiBadge>
              : mayPropose
                ? <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Secondary} icon={IconName.Edit} onClick={() => { setEditing(c); setTarget(c.roleId); }}>{t('capacity.propose')}</UiButton>
                : '—',
          },
        ]}
      />
      <UiConfirmDialog
        open={editing !== null}
        title={editing ? t('capacity.dialogTitle', { capacity: t(editing.label) }) : ''}
        message={t('capacity.dialogLead')}
        confirmLabel={t('capacity.send')}
        confirmIcon={IconName.Send}
        cancelLabel={t('common.cancel')}
        onConfirm={propose}
        onCancel={() => setEditing(null)}
      >
        <UiDropdown label={t('capacity.col.role')} value={target} onChange={setTarget} options={choices.map((r) => ({ value: r.id, label: `${local(r.name)} · v${r.version}` }))} />
      </UiConfirmDialog>
    </UiSection>
  );
}
