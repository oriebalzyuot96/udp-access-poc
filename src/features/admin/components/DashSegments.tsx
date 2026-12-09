import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiIcon } from '../../../shared/ui';
import type { DashDatum } from '../interfaces/dash-datum.interface';

/** A part-to-whole bar of statuses, with a legend that pairs each status colour with its icon, label and count. */
export function DashSegments({ items }: { items: DashDatum[] }) {
  const { t, formatNumber } = useI18n();
  const total = items.reduce((n, d) => n + d.value, 0);
  const shown = items.filter((d) => d.value > 0);
  return (
    <div className="dash-seg">
      <div className="dash-seg__bar" role="img" aria-label={items.map((d) => `${d.label} ${d.value}`).join(', ')}>
        {shown.map((d) => (
          <span key={d.id} className={`dash-seg__part dash-tone--${d.tone}`} style={{ flexGrow: d.value }} tabIndex={0}>
            <span className="dash-tip" role="tooltip">{d.label} · {t('dash.share', { value: formatNumber(d.value), pct: Math.round((d.value / Math.max(1, total)) * 100) })}</span>
          </span>
        ))}
      </div>
      <ul className="dash-seg__legend">
        {items.map((d) => (
          <li key={d.id} className={`dash-seg__key dash-tone--${d.tone}`}>
            <span className="dash-seg__swatch">{d.icon && <UiIcon name={d.icon} />}</span>
            <span className="dash-seg__name">{d.label}</span>
            <strong className="dash-seg__count">{formatNumber(d.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
