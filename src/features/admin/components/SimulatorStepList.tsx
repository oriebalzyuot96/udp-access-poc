import { RESULT_LABEL, RESULT_TONE, STEP_LABEL } from '../../../core/authz/constants/labels.constants';
import type { StepTrace } from '../../../core/authz/interfaces/step-trace.interface';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { cx, UiBadge, UiTag } from '../../../shared/ui';

/** The steps of the decision order with pass or fail, the reason code, the evidence and the remedy (AS-DEC-10). Admin simulator only. */
export function SimulatorStepList({ steps, remedy }: { steps: StepTrace[]; remedy: (step: StepTrace) => string | null }) {
  const { t } = useI18n();
  return (
    <ol className="trace">
      {steps.map((s) => {
        const fix = remedy(s);
        return (
          <li key={s.step} className={cx('trace__step', `trace__step--${s.result}`)}>
            <span className="trace__num" aria-hidden="true">{s.step}</span>
            <div className="u-stack">
              <div className="trace__head">
                <span className="trace__name">{t('simulator.step', { n: s.step, name: t(STEP_LABEL[s.step]) })}</span>
                <UiBadge tone={RESULT_TONE[s.result]}>{t(RESULT_LABEL[s.result])}</UiBadge>
                {s.reason && <span className="trace__code" dir="ltr"><UiTag>{s.reason}</UiTag></span>}
              </div>
              {s.evidence.length > 0 && (
                <p className="trace__detail">
                  {t('simulator.evidence')} {s.evidence.map((e) => <span key={e} dir="ltr"><UiTag>{e}</UiTag></span>)}
                </p>
              )}
              {fix && <p className="trace__remedy"><strong>{t('simulator.remedy')}</strong> {fix}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
