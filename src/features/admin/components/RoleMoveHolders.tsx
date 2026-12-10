import { useState } from 'react';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiConfirmDialog, UiDropdown, UiInlineAlert, UiTone, useToast } from '../../../shared/ui';

/**
 * AS-ROL-07: a role can be retired only when nobody holds it. This helps move its holders first: choose the role they
 * should hold instead, see who moves and what they would lose, and send one change request to Saviynt.
 */
export function RoleMoveHolders({ role, onClose }: { role: Role | null; onClose: () => void }) {
  const { t, local } = useI18n();
  const { data, roles, sel, dispatch } = useAccessStore();
  const { person: me } = useSession();
  const { notify } = useToast();
  const [target, setTarget] = useState('');
  if (!role) return null;

  const holders = data.assignments.filter((a) => a.roleId === role.id && a.status !== AssignmentStatus.Ended);
  const choices = roles.filter((r) => r.id !== role.id && r.domain === role.domain && r.population === role.population && r.status === RoleStatus.Published);
  const next = roles.find((r) => r.id === target);
  const lost = next ? sel.rolePermissions(role).filter((k) => !sel.rolePermissions(next).includes(k)) : [];

  const send = (): void => {
    if (!next || !me) return;
    dispatch({ type: StoreAction.Audit, event: { at: new Date().toISOString(), kind: AuditKind.HoldersMoveRequested, actorId: me.id, subject: role.id, detail: `${holders.length} → ${next.id}` } });
    notify(t('moveHolders.sent', { count: holders.length, role: local(next.name) }), UiTone.Success);
    setTarget('');
    onClose();
  };

  return (
    <UiConfirmDialog
      open
      title={t('moveHolders.title', { role: local(role.name) })}
      message={t('moveHolders.lead', { count: holders.length })}
      confirmLabel={t('moveHolders.send')}
      confirmIcon={IconName.Send}
      cancelLabel={t('common.cancel')}
      onConfirm={send}
      onCancel={() => { setTarget(''); onClose(); }}
    >
      <ul>{holders.map((a) => { const p = sel.findPerson(a.personId); return <li key={a.id}>{p ? local(p.name) : a.personId}</li>; })}</ul>
      <UiDropdown label={t('moveHolders.target')} value={target} onChange={setTarget} emptyLabel={t('moveHolders.pick')} options={choices.map((r) => ({ value: r.id, label: `${local(r.name)} · v${r.version}` }))} />
      {next && (lost.length
        ? <UiInlineAlert tone={UiTone.Warning}>{t('moveHolders.lose', { permissions: lost.join(t('common.listSeparator')) })}</UiInlineAlert>
        : <UiInlineAlert tone={UiTone.Success}>{t('moveHolders.noLoss')}</UiInlineAlert>)}
    </UiConfirmDialog>
  );
}
