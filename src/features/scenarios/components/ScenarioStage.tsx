import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { cx, IconName, UiBadge, UiCode, UiIcon, UiTag } from '../../../shared/ui';
import { statusTone } from '../../api-console/utils/status-tone.util';
import { KIND_ICON, KIND_LABEL, KIND_TONE } from '../constants/scenario.constants';
import type { ScenarioStageProps } from '../interfaces/scenario-stage-props.interface';

/** The current step, large: who talks to whom, what happens, what it carries and what the service answered. */
export function ScenarioStage({ step, index, total, actorName, call }: ScenarioStageProps) {
  const { t, local } = useI18n();
  const self = step.from === step.to;

  return (
    <div className={cx('stage', `stage--${KIND_TONE[step.kind]}`)}>
      <p className="stage__count">{t('scenarios.stepOf', { n: index + 1, total })}</p>
      <div className="stage__lane" key={index}>
        <span className="stage__actor">{actorName(step.from)}</span>
        {self ? (
          <span className="stage__self">{t('scenarios.internal')}</span>
        ) : (
          <>
            <span className="stage__arrow" aria-label={t('scenarios.to')}>
              <UiIcon name={IconName.ArrowEnd} />
            </span>
            <span className="stage__actor">{actorName(step.to)}</span>
          </>
        )}
      </div>
      <div className="stage__body" role="status" aria-live="polite">
        <p className="stage__kind">
          <UiIcon name={KIND_ICON[step.kind]} /> {t(KIND_LABEL[step.kind])}
        </p>
        <p className="stage__text">{local(step.text)}</p>
      </div>
      {step.data && (
        <dl className="stage__data" dir="ltr">
          {Object.entries(step.data).map(([k, v]) => (
            <div key={k} className="stage__datum">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {step.call && (
        <div className="stage__call">
          <p className="stage__call-head">
            <UiTag>{`${step.call.method} ${step.call.path}`}</UiTag>
            {call === null ? (
              <span className="u-muted">{t('api.sending')}</span>
            ) : call ? (
              <>
                <UiBadge tone={statusTone(call.status)}>{call.status ? String(call.status) : t('api.noAnswer')}</UiBadge>
                {call.code && <UiTag>{call.code}</UiTag>}
              </>
            ) : null}
          </p>
          {call && (
            <details className="stage__details">
              <summary>{t('api.responseBody')}</summary>
              <UiCode label={t('api.responseBody')} value={call.body} maxRows={12} />
            </details>
          )}
        </div>
      )}
    </div>
  );
}
