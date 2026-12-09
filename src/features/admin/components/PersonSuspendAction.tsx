import { useState } from 'react';
import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiButton, UiButtonVariant, UiConfirmDialog, UiConfirmTone, UiTextarea, UiTone, useToast } from '../../../shared/ui';

/**
 * FRS-UDP-UM UM-FR-011: an authorised person suspends a user’s access and restores it later. Every running assignment
 * is suspended at once and grants nothing until it is restored; both are audited. Not shown to whoever may not do it,
 * nor on one’s own record.
 */
export function PersonSuspendAction({ person }: { person: Person }) {
  const { t, local } = useI18n();
  const { can } = usePermission();
  const { notify } = useToast();
  const { person: me } = useSession();
  const { suspensions, dispatch } = useAccessStore();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  if (!me || me.id === person.id || !can(PageKey.AdminPeople, ActionType.Suspend)) return null;

  const suspended = suspensions.some((s) => s.personId === person.id);
  const name = local(person.name);
  const at = new Date().toISOString();
  const close = (): void => {
    setOpen(false);
    setReason('');
    setError(null);
  };
  const confirm = (): void => {
    if (suspended) {
      dispatch({ type: StoreAction.RestorePerson, personId: person.id, actorId: me.id, at });
      notify(t('person.restored', { name }), UiTone.Success);
      return close();
    }
    if (!reason.trim()) return setError(t('person.suspendReasonRequired'));
    dispatch({ type: StoreAction.SuspendPerson, personId: person.id, actorId: me.id, at, reason: reason.trim() });
    notify(t('person.suspended', { name }), UiTone.Warning);
    close();
  };

  return (
    <>
      <UiButton icon={suspended ? IconName.Rotate : IconName.Lock} variant={UiButtonVariant.Secondary} onClick={() => setOpen(true)}>
        {t(suspended ? 'person.restoreAccess' : 'person.suspendAccess')}
      </UiButton>
      <UiConfirmDialog
        open={open}
        tone={suspended ? UiConfirmTone.Default : UiConfirmTone.Danger}
        title={t(suspended ? 'person.restoreTitle' : 'person.suspendTitle', { name })}
        message={t(suspended ? 'person.restoreLead' : 'person.suspendLead')}
        confirmLabel={t(suspended ? 'person.restoreAccess' : 'person.suspendAccess')}
        confirmIcon={suspended ? IconName.Rotate : IconName.Lock}
        cancelLabel={t('common.cancel')}
        onConfirm={confirm}
        onCancel={close}
      >
        {!suspended && (
          <UiTextarea label={t('person.suspendReason')} placeholder={t('person.suspendReasonPlaceholder')} value={reason} onChange={setReason} error={error} rows={3} />
        )}
      </UiConfirmDialog>
    </>
  );
}
