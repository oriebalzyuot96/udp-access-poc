import { REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { AccountStatus } from '../../../core/data/enums/account-status.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { assuranceKey } from '../../../core/data/utils/assurance-label.util';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiKeyValue, UiSection, UiTag, UiTone } from '../../../shared/ui';
import { PEOPLE_ACCESS_STATUS } from '../constants/people-access-status.constants';
import { PERSON_ASSIGNMENT_STATUS } from '../constants/person-assignment-status.constants';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';
import type { PeopleRow } from '../interfaces/people-row.interface';
import { personAssignmentStatus } from '../utils/person-assignment-status.util';

/** The identity card (read-only, from DGE) and the three statuses FRS-UDP-UM 10.1 keeps apart. */
export function PersonIdentityCard({ row }: { row: PeopleRow }) {
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { sel } = useAccessStore();
  const { person } = row;
  const accountActive = (person.accountStatus ?? AccountStatus.Active) === AccountStatus.Active;
  const status = PEOPLE_ACCESS_STATUS[row.status];
  // UDP access: live while any assignment is active; suspended when only suspended ones remain.
  const counts = new Map<AssignmentStatus, number>();
  for (const a of row.assignments) {
    const s = personAssignmentStatus(a, sel.today);
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  const udp = counts.get(AssignmentStatus.Active)
    ? { label: t('person.udp.active'), tone: UiTone.Success }
    : counts.get(AssignmentStatus.Suspended)
      ? { label: t('person.udp.suspended'), tone: UiTone.Danger }
      : counts.get(AssignmentStatus.Ended)
        ? { label: t('person.udp.ended'), tone: UiTone.Neutral }
        : { label: t('person.udp.none'), tone: UiTone.Neutral };

  return (
    <div className="u-stack">
      <UiSection title={t('person.identity')} icon={IconName.Fingerprint} card actions={<UiBadge tone={status.tone}>{t(status.label)}</UiBadge>}>
        <UiKeyValue
          items={[
            { id: 'provider', label: t('person.provider'), value: t(person.provider === IdentityProvider.DgeEntraId ? 'signIn.provider.dge' : 'signIn.provider.local') },
            { id: 'designation', label: t('people.designation'), value: local(person.title) },
            { id: 'unit', label: t('people.unit'), value: person.orgUnit ? local(person.orgUnit) : '—' },
            ...(person.employeeNumber ? [{ id: 'employee', label: t('person.employeeNumber'), value: <UiTag>{person.employeeNumber}</UiTag> }, { id: 'grade', label: t('person.grade'), value: person.grade ?? '—' }] : []),
            ...(person.workforce === 'contractor'
              ? [
                  { id: 'sponsor', label: t('person.sponsor'), value: local(sel.findPerson(person.sponsorId ?? '')?.name ?? { en: '—', ar: '—' }) },
                  { id: 'contractEnd', label: t('person.contractEnd'), value: person.contractEnd ? <UiBadge tone={UiTone.Warning}>{formatDate(person.contractEnd)}</UiBadge> : '—' },
                ]
              : []),
            { id: 'region', label: t('person.region'), value: person.region ? t(REGION_LABEL[person.region]) : '—' },
            { id: 'oid', label: 'oid', value: <UiTag>{person.oid}</UiTag> },
            { id: 'loa', label: t('person.assurance'), value: <UiTag>{t(assuranceKey(person.assurance))}</UiTag> },
            { id: 'lastSignIn', label: t('people.lastSignIn'), value: person.lastSignIn ? formatDateTime(person.lastSignIn) : t('people.never') },
          ]}
        />
        <p className="u-muted">{t('person.identityNote')}</p>
      </UiSection>

      <UiSection title={t('person.statuses')} icon={IconName.Sliders} card lead={t('person.statusesLead')}>
        <UiKeyValue
          items={[
            {
              id: 'account',
              label: t('person.status.account'),
              value: <span className="u-cluster"><UiBadge tone={accountActive ? UiTone.Success : UiTone.Danger}>{t(accountActive ? 'person.account.active' : 'person.account.disabled')}</UiBadge><span className="u-muted">{t('person.status.accountHeld')}</span></span>,
            },
            {
              id: 'udp',
              label: t('person.status.udp'),
              value: <span className="u-cluster"><UiBadge tone={udp.tone}>{udp.label}</UiBadge><span className="u-muted">{t('person.status.udpHeld')}</span></span>,
            },
            {
              id: 'assignments',
              label: t('person.status.assignments'),
              value:
                row.status === PeopleAccessStatus.NoAccess && counts.size === 0 ? (
                  t('person.status.noAssignment')
                ) : (
                  <span className="u-cluster">
                    {[...counts].map(([s, n]) => (
                      <UiBadge key={s} tone={PERSON_ASSIGNMENT_STATUS[s].tone}>{`${t(PERSON_ASSIGNMENT_STATUS[s].label)} · ${n}`}</UiBadge>
                    ))}
                    {row.status === PeopleAccessStatus.Expiring && <UiBadge tone={UiTone.Warning}>{t('people.status.expiring')}</UiBadge>}
                  </span>
                ),
            },
          ]}
        />
      </UiSection>
    </div>
  );
}
