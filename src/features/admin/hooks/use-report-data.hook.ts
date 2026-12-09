import { useEffect, useState } from 'react';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { ReportData } from '../interfaces/report-data.interface';

/** public/data/{en,ar}/reports.json: last use of each assignment and the denials; null until loaded, or if missing. */
export function useReportData(): ReportData | null {
  const [data, setData] = useState<ReportData | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    loadBilingualJson<ReportData>('reports', controller.signal).then(setData).catch(() => setData(null));
    return () => controller.abort();
  }, []);
  return data;
}
