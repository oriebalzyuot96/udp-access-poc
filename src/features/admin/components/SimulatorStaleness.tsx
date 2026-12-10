import { useState } from 'react';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { IconName, UiBadge, UiDropdown, UiSection, UiTable, UiTone } from '../../../shared/ui';

const MINUTES = [0, 1, 4, 5, 6, 10, 15, 16, 20];
const OUTAGE_CHECKS = [1, 10, 16];

interface StaleRow {
  id: string;
  label: TranslationKey;
  /** Minutes this kind of data may be old before the decision refuses (fail closed). */
  limit: number;
}

/**
 * How the decision service treats old data (SRS-SS-AUTHZ AS-DEC-05, AS-AC-11, AS-DLG-10; FRS-UDP-UM BR-UM-16,
 * AC-UM-15; FR-AZ-06). Up to the limit it answers on the last rules and data it holds; past the limit it refuses rather
 * than guess. Establishment and delegation data have the shorter limit.
 */
export function SimulatorStaleness() {
  const { t } = useI18n();
  const { settings } = useAccessStore();
  const all = settings.decision.stalenessMinutes;
  const est = settings.decision.establishmentStalenessMinutes;
  const [age, setAge] = useState('0');
  const minutes = Number(age);
  const rows: StaleRow[] = [
    { id: 'staff', label: 'stale.row.staff', limit: all },
    { id: 'customer', label: 'stale.row.customer', limit: all },
    { id: 'acting', label: 'stale.row.acting', limit: est },
  ];
  const verdict = (limit: number, at: number) =>
    at === 0
      ? <UiBadge tone={UiTone.Success}>{t('stale.fresh')}</UiBadge>
      : at <= limit
        ? <UiBadge tone={UiTone.Info}>{t('stale.lastKnown')}</UiBadge>
        : <UiBadge tone={UiTone.Danger}>{t('stale.refused')}</UiBadge>;

  return (
    <UiSection card icon={IconName.Clock} title={t('stale.title')} lead={t('stale.lead', { est, all })}>
      <UiDropdown label={t('stale.age')} value={age} onChange={setAge} options={MINUTES.map((m) => ({ value: String(m), label: t('stale.minutes', { count: m }) }))} />
      <UiTable<StaleRow>
        caption={t('stale.table', { count: minutes })}
        rows={rows}
        rowKey={(r) => r.id}
        columns={[
          { id: 'kind', header: t('stale.col.request'), rowHeader: true, primary: true, cell: (r) => t(r.label) },
          { id: 'limit', header: t('stale.col.limit'), cell: (r) => t('stale.minutes', { count: r.limit }) },
          { id: 'answer', header: t('stale.col.answer'), cell: (r) => verdict(r.limit, minutes) },
        ]}
      />
      <UiTable<number>
        caption={t('stale.outage')}
        rows={OUTAGE_CHECKS}
        rowKey={(m) => String(m)}
        columns={[
          { id: 'at', header: t('stale.col.check'), rowHeader: true, cell: (m) => t('stale.minutes', { count: m }) },
          { id: 'self', header: t('stale.row.staff'), cell: (m) => verdict(all, m) },
          { id: 'acting', header: t('stale.row.acting'), cell: (m) => verdict(est, m) },
        ]}
      />
      <p className="u-muted">{t('stale.changes', { est })}</p>
    </UiSection>
  );
}
