import { useEffect, useState } from 'react';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { BirthrightData } from '../interfaces/birthright-data.interface';

/** public/data/{en,ar}/birthright.json: units, HR grades and the rule versions; null until loaded, or if missing. */
export function useBirthrightData(): BirthrightData | null {
  const [data, setData] = useState<BirthrightData | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    loadBilingualJson<BirthrightData>('birthright', controller.signal).then(setData).catch(() => setData(null));
    return () => controller.abort();
  }, []);
  return data;
}
