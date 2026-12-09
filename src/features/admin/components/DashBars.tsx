import { useNavigate } from 'react-router';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { DashDatum } from '../interfaces/dash-datum.interface';

interface DashBarsProps {
  items: DashDatum[];
  /** Ordered buckets: one hue stepped light to dark, instead of one flat colour. */
  ordinal?: boolean;
  empty: string;
}

/** Horizontal bars, one hue, value at the end of each bar; hover or focus shows the share of the total. */
export function DashBars({ items, ordinal, empty }: DashBarsProps) {
  const { t, formatNumber } = useI18n();
  const navigate = useNavigate();
  const total = items.reduce((n, d) => n + d.value, 0);
  const max = Math.max(1, ...items.map((d) => d.value));
  if (total === 0) return <p className="dash-empty">{empty}</p>;
  return (
    <ul className={`dash-bars${ordinal ? ' dash-bars--ordinal' : ''}`}>
      {items.map((d, i) => {
        const pct = Math.round((d.value / total) * 100);
        const tip = t('dash.share', { value: formatNumber(d.value), pct });
        return (
          <li
            key={d.id}
            className="dash-bars__row"
            style={{ '--w': `${(d.value / max) * 100}%`, '--step': i } as React.CSSProperties}
            tabIndex={0}
            aria-label={`${d.label}: ${tip}`}
            onClick={() => d.to && navigate(d.to)}
            onKeyDown={(e) => e.key === 'Enter' && d.to && navigate(d.to)}
          >
            <span className="dash-bars__label">{d.label}</span>
            <span className="dash-bars__track"><span className="dash-bars__bar" /></span>
            <span className="dash-bars__value">{formatNumber(d.value)}</span>
            <span className="dash-tip" role="tooltip">{d.label} · {tip}</span>
          </li>
        );
      })}
    </ul>
  );
}
