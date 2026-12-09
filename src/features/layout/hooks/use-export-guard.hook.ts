import { useCallback } from 'react';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { UiTone, useToast } from '../../../shared/ui';
import { EXPORT_ALERT_COUNT, EXPORT_ALERT_WINDOW_MS, EXPORT_ROW_LIMIT, EXPORT_ROW_LIMIT_DEFAULT } from '../constants/export-limits.constants';

/** This session’s recent exports, to spot unusual download volume. */
const recent: number[] = [];

/**
 * FR-DP-07: every export is audited; more rows than the role may export is refused and needs approval, and unusual
 * download volume raises an alert. Returns whether the file may be written.
 */
export function useExportGuard(name: string): (rows: number) => boolean {
  const { t } = useI18n();
  const { notify } = useToast();
  const { person } = useSession();
  const { dispatch } = useAccessStore();
  return useCallback(
    (rows: number): boolean => {
      const actorId = person?.id ?? 'unknown';
      const at = new Date().toISOString();
      const limit = person?.adminRole ? EXPORT_ROW_LIMIT[person.adminRole] : EXPORT_ROW_LIMIT_DEFAULT;
      if (rows > limit) {
        dispatch({ type: StoreAction.Audit, event: { at, kind: AuditKind.ExportRefused, actorId, subject: name, detail: `${rows} > ${limit}` } });
        notify(t('export.overLimit', { rows: String(rows), limit: String(limit) }), UiTone.Warning);
        return false;
      }
      const now = Date.now();
      while (recent.length && now - recent[0]! > EXPORT_ALERT_WINDOW_MS) recent.shift();
      recent.push(now);
      dispatch({ type: StoreAction.Audit, event: { at, kind: AuditKind.Exported, actorId, subject: name, detail: String(rows) } });
      if (recent.length > EXPORT_ALERT_COUNT) {
        dispatch({ type: StoreAction.Audit, event: { at, kind: AuditKind.ExportAlert, actorId, subject: name, detail: `${recent.length} / 10 min` } });
        notify(t('export.alert', { count: String(recent.length) }), UiTone.Warning);
      }
      return true;
    },
    [dispatch, name, notify, person, t],
  );
}
