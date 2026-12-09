import { cx, IconName, UiIcon } from '../../../shared/ui';
import { ReturnStepState } from '../enums/return-step-state.enum';
import type { ReturnStepsProps } from '../interfaces/return-steps-props.interface';

const ICON: Record<ReturnStepState, IconName> = {
  [ReturnStepState.Waiting]: IconName.Clock,
  [ReturnStepState.Running]: IconName.Rotate,
  [ReturnStepState.Done]: IconName.CheckCircle,
  [ReturnStepState.Skipped]: IconName.Skip,
};

/** The steps after UAE PASS, ticked off as they happen; the list is a live region so each step is read. */
export function ReturnSteps({ label, steps }: ReturnStepsProps) {
  return (
    <ol className="return-steps" aria-label={label} aria-live="polite">
      {steps.map((s) => (
        <li key={s.id} className={cx('return-steps__item', `is-${s.state}`)}>
          <span className="return-steps__icon" aria-hidden="true"><UiIcon name={ICON[s.state]} /></span>
          <span className="return-steps__text">
            <span className="return-steps__label">{s.label}</span>
            {s.detail && s.state !== ReturnStepState.Waiting && <code className="return-steps__detail" dir="ltr">{s.detail}</code>}
          </span>
        </li>
      ))}
    </ol>
  );
}
