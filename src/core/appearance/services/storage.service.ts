import type { StorageKey } from '../enums/storage-key.enum';

/** Storage can be blocked (private mode, policy); the app then keeps choices for the session only. */
export const storage = {
  read<T>(key: StorageKey): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  },
  write(key: StorageKey, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable: the choice still applies until reload */
    }
  },
};
