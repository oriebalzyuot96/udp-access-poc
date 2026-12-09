import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { DashDatum } from '../interfaces/dash-datum.interface';

/** Columns over time on one baseline; only the peak carries a direct label, the rest show on hover or focus. */
export function DashColumns({ items, empty }: { items: DashDatum[]; empty: string }) {
  const { t, formatNumber } = useI18n();
  const max = Math.max(...items.map((d) => d.value));
  const total = items.reduce((n, d) => n + d.value, 0);
  if (total === 0) return <p className="dash-empty">{empty}</p>;
  const peak = items.findIndex((d) => d.value === max);
  return (
    <div className="dash-cols">
      <p className="dash-cols__total">{t('dash.total', { count: formatNumber(total) })}</p>
      <ol className="dash-cols__plot">
        {items.map((d, i) => (
          <li key={d.id} className="dash-cols__col" tabIndex={0} aria-label={`${d.label}: ${formatNumber(d.value)}`}>
            <span className="dash-cols__area">
              {i === peak && <span className="dash-cols__peak">{formatNumber(d.value)}</span>}
              <span className={`dash-cols__bar${d.value === 0 ? ' is-zero' : ''}`} style={{ height: `${(d.value / max) * 100}%` }} />
            </span>
            <span className="dash-cols__label">{d.label}</span>
            <span className="dash-tip" role="tooltip">{d.label} · {formatNumber(d.value)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
