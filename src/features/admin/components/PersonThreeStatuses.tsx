import { AccountStatus } from '../../../core/data/enums/account-status.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiKeyValue, UiSection, UiTone } from '../../../shared/ui';
import { PROVIDER_LABEL } from '../../sign-in/constants/sign-in-page.constants';

/**
 * FRS-UDP-UM V1.0 10.1 and UM-FR-038: three statuses kept apart. The identity account is held by its provider and only
 * read here; the access to the UDP is held by the UDP (changed by the UDP Access Administrator); each assignment keeps
 * its own status. A suspended access blocks every protected operation without changing any assignment.
 */
export function PersonThreeStatuses({ person }: { person: Person }) {
  const { t, formatDateTime } = useI18n();
  const { sel, suspensions } = useAccessStore();
  const hold = suspensions.find((s) => s.personId === person.id);
  const all = sel.assignmentsOf(person.id);
  const count = (s: AssignmentStatus): number => all.filter((a) => a.status === s).length;
  return (
    <UiSection title={t('threeStatus.title')} icon={IconName.Shield} lead={t('threeStatus.lead')} card>
      <UiKeyValue
        items={[
          { id: 'identity', label: t('threeStatus.identity'), value: <span><UiBadge tone={person.accountStatus === AccountStatus.Disabled ? UiTone.Danger : UiTone.Success}>{t(person.accountStatus === AccountStatus.Disabled ? 'person.account.disabled' : 'person.account.active')}</UiBadge> {t('threeStatus.heldBy', { provider: t(PROVIDER_LABEL[person.provider]) })}</span> },
          {
            id: 'udp',
            label: t('threeStatus.udp'),
            value: hold ? (
              <span><UiBadge tone={hold.ended ? UiTone.Danger : UiTone.Warning}>{t(hold.ended ? 'udpAccess.status.ended' : 'udpAccess.status.suspended')}</UiBadge> {hold.reason} · {formatDateTime(hold.at)}</span>
            ) : (
              <UiBadge tone={UiTone.Success}>{t('udpAccess.status.active')}</UiBadge>
            ),
          },
          { id: 'assignments', label: t('threeStatus.assignments'), value: t('udpAccess.assignments', { active: count(AssignmentStatus.Active), suspended: count(AssignmentStatus.Suspended) }) },
        ]}
      />
    </UiSection>
  );
}
