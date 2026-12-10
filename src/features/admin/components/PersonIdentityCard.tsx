import { IdentityProvider } from '../../../core/data/enums/identity-provider.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiKeyValue, UiSection, UiTag, UiTone } from '../../../shared/ui';
import { PEOPLE_ACCESS_STATUS } from '../constants/people-access-status.constants';
import type { PeopleRow } from '../interfaces/people-row.interface';

/** The identity card (read-only, from DGE). The three statuses of FRS-UDP-UM 10.1 are shown by PersonThreeStatuses. */
export function PersonIdentityCard({ row }: { row: PeopleRow }) {
  const { t, local, formatDate, formatDateTime } = useI18n();
  const { sel } = useAccessStore();
  const { person } = row;
  const status = PEOPLE_ACCESS_STATUS[row.status];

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
            { id: 'lastSignIn', label: t('people.lastSignIn'), value: person.lastSignIn ? formatDateTime(person.lastSignIn) : t('people.never') },
          ]}
        />
        <p className="u-muted">{t('person.identityNote')}</p>
      </UiSection>

    </div>
  );
}
