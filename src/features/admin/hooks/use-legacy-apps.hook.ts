import { useEffect, useState } from 'react';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { LegacyAppsData } from '../interfaces/legacy-apps-data.interface';

/** The existing applications, their accounts and the possible matches between them; null until loaded. */
export function useLegacyApps(): LegacyAppsData | null {
  const [data, setData] = useState<LegacyAppsData | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    loadBilingualJson<LegacyAppsData>('legacy-apps', controller.signal).then(setData).catch(() => setData(null));
    return () => controller.abort();
  }, []);
  return data;
}
