import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { Role } from '../../../core/data/interfaces/role.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiDialog, UiDialogPlacement, UiInlineAlert } from '../../../shared/ui';

/**
 * AS-ROL-07: a role can be retired only when nobody holds it. This shows who holds it; the holders are moved to another
 * role first.
 */
export function RoleMoveHolders({ role, onClose }: { role: Role | null; onClose: () => void }) {
  const { t, local } = useI18n();
  const { data, sel } = useAccessStore();
  if (!role) return null;

  const holders = data.assignments.filter((a) => a.roleId === role.id && a.status !== AssignmentStatus.Ended);

  return (
    <UiDialog open onClose={onClose} placement={UiDialogPlacement.Center} title={t('moveHolders.title', { role: local(role.name) })} subtitle={t('moveHolders.lead', { count: holders.length })}>
      <ul>{holders.map((a) => { const p = sel.findPerson(a.personId); return <li key={a.id}>{p ? local(p.name) : a.personId}</li>; })}</ul>
      <UiInlineAlert>{t('moveHolders.note')}</UiInlineAlert>
    </UiDialog>
  );
}
