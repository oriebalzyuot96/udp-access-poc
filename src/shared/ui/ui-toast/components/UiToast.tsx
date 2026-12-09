import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../../../../core/i18n/providers/I18nProvider';
import { cx } from '../../utils/cx.util';
import { UiIcon } from '../../ui-icon/components/UiIcon';
import { IconName } from '../../ui-icon/enums/icon-name.enum';
import { UiIconSize } from '../../ui-icon/enums/ui-icon-size.enum';
import { TONE_ICON } from '../../ui-tone/constants/ui-tone.constants';
import { UiTone } from '../../ui-tone/enums/ui-tone.enum';
import '../styles/ui-toast.scss';
import type { Toast } from '../interfaces/toast.interface';
import type { ToastValue } from '../interfaces/toast-value.interface';

const ToastContext = createContext<ToastValue | null>(null);
const TOAST_MS = 5000;
const MAX_TOASTS = 3;

/** Toasts sit at the top, clear of the phone keyboard, and are read out through one polite live region. */
export function UiToastProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((x) => x.id !== id));
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const notify = useCallback(
    (text: string, tone: UiTone = UiTone.Info) => {
      const id = ++counter.current;
      setToasts((list) => [...list.slice(1 - MAX_TOASTS), { id, tone, text }]);
      timers.current.set(id, window.setTimeout(() => dismiss(id), TOAST_MS));
    },
    [dismiss],
  );

  useEffect(() => {
    const all = timers.current;
    return () => all.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="ui-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={cx('ui-toast', `ui-toast--${toast.tone}`)}>
            <UiIcon name={TONE_ICON[toast.tone] ?? IconName.Info} />
            <span className="ui-toast__text">{toast.text}</span>
            <button type="button" className="ui-icon-btn ui-icon-btn--sm" aria-label={t('common.close')} onClick={() => dismiss(toast.id)}>
              <UiIcon name={IconName.Close} size={UiIconSize.Sm} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastValue {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast needs UiToastProvider');
  return value;
}
