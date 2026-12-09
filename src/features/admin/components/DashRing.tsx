import { useI18n } from '../../../core/i18n/providers/I18nProvider';

const R = 52;
const C = 2 * Math.PI * R;

/** The headline: share of staff in scope whose access needs no follow-up, as a ring and a number. */
export function DashRing({ value, total }: { value: number; total: number }) {
  const { t, formatNumber } = useI18n();
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <section className="dash-hero" aria-label={t('dash.health')}>
      <svg className="dash-hero__ring" viewBox="0 0 120 120" aria-hidden="true">
        <circle className="dash-hero__track" cx="60" cy="60" r={R} />
        <circle className="dash-hero__fill" cx="60" cy="60" r={R} strokeDasharray={`${(pct / 100) * C} ${C}`} />
      </svg>
      <div className="dash-hero__text">
        <p className="dash-hero__label">{t('dash.health')}</p>
        <p className="dash-hero__value">{formatNumber(pct)}%</p>
        <p className="dash-hero__note">{t('dash.healthText', { count: formatNumber(value), total: formatNumber(total) })}</p>
      </div>
    </section>
  );
}
