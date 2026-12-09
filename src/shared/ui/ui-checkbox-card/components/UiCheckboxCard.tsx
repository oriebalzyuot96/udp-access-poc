import '../styles/ui-checkbox-card.scss';
import type { UiCheckboxCardProps } from '../interfaces/ui-checkbox-card-props.interface';

/** A native checkbox inside a large label: the whole card is the target. */
export function UiCheckboxCard({ label, meta, checked, onChange, disabled }: UiCheckboxCardProps) {
  return (
    <label className="ui-check-card">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="ui-check-card__text">
        <span className="ui-check-card__label">{label}</span>
        {meta && <span className="ui-check-card__meta">{meta}</span>}
      </span>
    </label>
  );
}
