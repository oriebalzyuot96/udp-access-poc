import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { HttpLogEntry } from '../../../core/http/interfaces/http-log-entry.interface';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiCode, UiEmptyState, UiSection, UiTag } from '../../../shared/ui';
import { statusTone } from '../utils/status-tone.util';
import type { ApiResultPanelProps } from '../interfaces/api-result-panel-props.interface';

const traceText = (entry: HttpLogEntry) => entry.trace.map((line) => `${line.phase.padEnd(8)} ${line.name.padEnd(11)} ${line.note}`).join('\n');

/** The answer to the last call: status, what each interceptor did, the headers sent and the body returned. */
export function ApiResultPanel({ entry, sending, returned, onUseReturned }: ApiResultPanelProps) {
  const { t, formatNumber } = useI18n();

  if (!entry) {
    return (
      <UiSection title={t('api.result')} icon={IconName.Inbox} card live>
        <UiEmptyState icon={IconName.Inbox} text={sending ? t('api.sending') : t('api.noResult')} />
      </UiSection>
    );
  }

  return (
    <UiSection title={t('api.result')} icon={IconName.Inbox} card live>
      <div className="api-status">
        <UiBadge tone={statusTone(entry.status)}>{entry.status ? String(entry.status) : t('api.noAnswer')}</UiBadge>
        {entry.code && <UiTag>{entry.code}</UiTag>}
        <span className="u-muted">{t('api.duration', { ms: formatNumber(entry.durationMs) })}</span>
        <span className="u-muted u-mono">{entry.request.id}</span>
      </div>
      <h3 className="api-sub">{t('api.trace')}</h3>
      <UiCode label={t('api.trace')} value={traceText(entry)} maxRows={10} />
      <h3 className="api-sub">{t('api.headersSent')}</h3>
      <UiCode label={t('api.headersSent')} value={entry.request.headers} maxRows={8} />
      <h3 className="api-sub">{t('api.responseBody')}</h3>
      <UiCode label={t('api.responseBody')} value={entry.response?.body ?? null} />
      {returned && (
        <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Check} onClick={onUseReturned}>
          {t('api.useReturned')}
        </UiButton>
      )}
    </UiSection>
  );
}
