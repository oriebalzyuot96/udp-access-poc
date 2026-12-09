import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { SENSITIVITY_LABEL } from '../../../core/authz/constants/labels.constants';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { SensitivityMeterProps } from '../interfaces/sensitivity-meter-props.interface';
import '../styles/services.scss';

const LEVELS = [Sensitivity.Low, Sensitivity.Medium, Sensitivity.High];

/** How the permissions of a service split by sensitivity: a bar, and the numbers beside it. */
export function SensitivityMeter({ permissions }: SensitivityMeterProps) {
  const { t } = useI18n();
  return (
    <div className="meter" role="img" aria-label={LEVELS.map((l) => `${t(SENSITIVITY_LABEL[l])}: ${permissions.filter((p) => p.sensitivity === l).length}`).join('، ')}>
      <div className="meter__bar" aria-hidden="true">
        {LEVELS.map((level) => {
          const n = permissions.filter((p) => p.sensitivity === level).length;
          return n > 0 ? <span key={level} className={`meter__part meter__part--${level}`} style={{ flexGrow: n }} /> : null;
        })}
      </div>
      <span className="meter__legend" aria-hidden="true">
        {LEVELS.map((level) => (
          <span key={level} className={`meter__key meter__key--${level}`}>{permissions.filter((p) => p.sensitivity === level).length}</span>
        ))}
      </span>
    </div>
  );
}
