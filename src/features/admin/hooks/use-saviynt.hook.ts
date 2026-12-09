import { useEffect, useState } from 'react';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { SaviyntData } from '../interfaces/saviynt-data.interface';

/** The simulated Saviynt connector data; null until loaded, or if the file is missing. */
export function useSaviynt(): SaviyntData | null {
  const [data, setData] = useState<SaviyntData | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    loadBilingualJson<SaviyntData>('saviynt', controller.signal).then(setData).catch(() => setData(null));
    return () => controller.abort();
  }, []);
  return data;
}
