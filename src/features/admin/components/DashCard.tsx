import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiIcon } from '../../../shared/ui';
import type { DashDatum } from '../interfaces/dash-datum.interface';

interface DashCardProps {
  title: string;
  lead: string;
  icon: IconName;
  /** The page behind the chart, shown as "Open" in the card header. */
  to?: string;
  /** The same numbers as a table, so nothing is read from colour or shape alone. */
  rows: DashDatum[];
  wide?: boolean;
  children: ReactNode;
}

/** A dashboard card: title, one-line lead, the chart, and a table view of the same numbers. */
export function DashCard({ title, lead, icon, to, rows, wide, children }: DashCardProps) {
  const { t, formatNumber } = useI18n();
  return (
    <section className={`dash-card${wide ? ' dash-card--wide' : ''}`} aria-label={title}>
      <header className="dash-card__head">
        <span className="dash-card__icon"><UiIcon name={icon} /></span>
        <div className="dash-card__titles">
          <h3 className="dash-card__title">{title}</h3>
          <p className="dash-card__lead">{lead}</p>
        </div>
        {to && <Link className="dash-card__open" to={to}>{t('dash.open')}<UiIcon name={IconName.ChevronEnd} /></Link>}
      </header>
      <div className="dash-card__body">{children}</div>
      {rows.length > 0 && (
        <details className="dash-card__table">
          <summary>{t('dash.table')}</summary>
          <table>
            <thead><tr><th scope="col">{t('dash.item')}</th><th scope="col">{t('dash.count')}</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><th scope="row">{r.label}</th><td>{formatNumber(r.value)}</td></tr>)}</tbody>
          </table>
        </details>
      )}
    </section>
  );
}
