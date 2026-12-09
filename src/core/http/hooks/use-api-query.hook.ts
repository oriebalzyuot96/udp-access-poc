import { useCallback, useEffect, useState } from 'react';
import { useHttp } from '../providers/HttpProvider';
import { HttpError } from '../services/http-error';
import type { ApiQuery } from '../interfaces/api-query.interface';

/** GETs a URL through the client (interceptors, toasts and all) and keeps the answer. */
export function useApiQuery<T>(url: string | null): ApiQuery<T> {
  const { client } = useHttp();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<HttpError | null>(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    client
      .get<T>(url)
      .then((r) => !cancelled && setData(r.body))
      .catch((e: unknown) => !cancelled && setError(HttpError.from(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [client, url, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { data, error, loading, reload };
}
