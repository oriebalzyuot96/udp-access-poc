import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { cx, IconName, UiIcon, UiItemButton } from '../../../shared/ui';
import { KIND_ICON, KIND_LABEL, KIND_TONE } from '../constants/scenario.constants';
import type { ScenarioTimelineProps } from '../interfaces/scenario-timeline-props.interface';

/** Every step of the variant; each one is a button that shows that step. */
export function ScenarioTimeline({ steps, current, actorName, onSelect }: ScenarioTimelineProps) {
  const { t, local } = useI18n();
  return (
    <ol className="timeline">
      {steps.map((step, i) => (
        <li key={i} className={cx('timeline__item', `timeline__item--${KIND_TONE[step.kind]}`, i < current && 'is-past', i === current && 'is-current')}>
          <UiItemButton className="timeline__button" aria-current={i === current ? 'step' : undefined} onClick={() => onSelect(i)}>
            <span className="timeline__num" aria-hidden="true">{i + 1}</span>
            <span className="timeline__text">
              <span className="timeline__who">
                {actorName(step.from)}
                {step.from !== step.to && (
                  <>
                    {' '}<UiIcon name={IconName.ArrowEnd} /> {actorName(step.to)}
                  </>
                )}
              </span>
              <span className="timeline__what">{local(step.text)}</span>
            </span>
            <span className="timeline__kind">
              <UiIcon name={KIND_ICON[step.kind]} />
              <span className="u-visually-hidden">{t(KIND_LABEL[step.kind])}</span>
            </span>
          </UiItemButton>
        </li>
      ))}
    </ol>
  );
}
