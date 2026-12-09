import { DataTable } from '../../layout/components/DataTable';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useHttp } from '../../../core/http/providers/HttpProvider';
import type { HttpLogEntry } from '../../../core/http/interfaces/http-log-entry.interface';
import { IconName, UiBadge, UiButton, UiButtonSize, UiButtonVariant, UiEmptyState, UiSection, UiTag } from '../../../shared/ui';
import { statusTone } from '../utils/status-tone.util';

/** Every call the app made, newest first, including the silent ones (token exchange, refresh, revoke). */
export function ApiLogTable() {
  const { t, formatDateTime, formatNumber } = useI18n();
  const { log, clearLog } = useHttp();

  return (
    <UiSection
      title={t('api.log')}
      icon={IconName.List}
      lead={t('api.logLead')}
      actions={log.length > 0 && <UiButton size={UiButtonSize.Sm} variant={UiButtonVariant.Ghost} onClick={clearLog}>{t('api.clear')}</UiButton>}
    >
      {log.length === 0 ? (
        <UiEmptyState icon={IconName.List} text={t('api.logEmpty')} />
      ) : (
        <DataTable<HttpLogEntry>
          caption={t('api.log')}
          rows={log}
          rowKey={(e) => e.id}
          columns={[
            { id: 'call', header: t('api.col.call'), rowHeader: true, cell: (e) => <span className="u-mono" dir="ltr">{`${e.request.method} ${e.request.url}`}</span> },
            { id: 'status', primary: true, header: t('api.col.status'), cell: (e) => <UiBadge tone={statusTone(e.status)}>{e.status ? String(e.status) : t('api.noAnswer')}</UiBadge> },
            { id: 'code', header: t('api.col.code'), cell: (e) => (e.code ? <UiTag>{e.code}</UiTag> : '—') },
            { id: 'flags', header: t('api.col.flags'), cell: (e) => [e.request.meta.silent && t('api.flag.silent'), e.request.meta.retried && t('api.flag.retried')].filter(Boolean).join(' · ') || '—' },
            { id: 'ms', header: t('api.col.ms'), cell: (e) => formatNumber(e.durationMs) },
            { id: 'at', header: t('api.col.at'), dateValue: (e) => e.at, cell: (e) => formatDateTime(e.at) },
          ]}
        />
      )}
    </UiSection>
  );
}
