import { useEffect, useState } from 'react';
import { loadBilingualJson } from '../../../core/data/services/bilingual-json.service';
import type { UaePassAccount } from '../interfaces/uae-pass-account.interface';

/** The test UAE PASS accounts; empty until loaded. */
export function useUaePassAccounts(): UaePassAccount[] {
  const [accounts, setAccounts] = useState<UaePassAccount[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    loadBilingualJson<UaePassAccount[]>('uae-pass-accounts', controller.signal).then(setAccounts).catch(() => setAccounts([]));
    return () => controller.abort();
  }, []);
  return accounts;
}
