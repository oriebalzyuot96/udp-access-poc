import { useEffect, useState } from 'react';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { HomeServiceStatus } from '../interfaces/home-service-status.interface';

const IN_SYNC = 'in-sync';

/** B-02 "registration alerts": services whose manifest is blocked or not yet promoted. Empty until loaded. */
export function useHomeRegistrationAlerts(): HomeServiceStatus[] {
  const [alerts, setAlerts] = useState<HomeServiceStatus[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    loadBilingualJson<{ services?: HomeServiceStatus[] }>('services', controller.signal)
      .then((file) => setAlerts((file.services ?? []).filter((s) => s.status !== IN_SYNC)))
      .catch(() => setAlerts([]));
    return () => controller.abort();
  }, []);
  return alerts;
}
