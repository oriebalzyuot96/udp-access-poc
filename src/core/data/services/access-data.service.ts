import type { AccessData } from '../interfaces/access-data.interface';
import type { AppSettings } from '../interfaces/app-settings.interface';
import { loadBilingualJson } from './bilingual-json.service';

const DATA_FILES: readonly (keyof AccessData)[] = [
  'resources',
  'permissions',
  'tasks',
  'roles',
  'people',
  'assignments',
  'establishments',
  'delegations',
  'records',
  'policies',
  'conflicts',
  'approvals',
];

export class DataLoadError extends Error {
  constructor(readonly file: string, readonly status: number) {
    super(`Could not load ${file} (${status})`);
  }
}

async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}${path}`, { signal, cache: 'no-cache' });
  if (!response.ok) throw new DataLoadError(path, response.status);
  return (await response.json()) as T;
}

/** Loads the settings and every data file (English and Arabic copies, joined) in parallel; the caller shows the loader meanwhile. */
export async function loadAppData(signal: AbortSignal): Promise<{ settings: AppSettings; data: AccessData }> {
  const [settings, ...lists] = await Promise.all([
    getJson<AppSettings>('config/app-settings.json', signal),
    ...DATA_FILES.map((file) => loadBilingualJson<unknown[]>(file, signal)),
  ]);
  const data = Object.fromEntries(DATA_FILES.map((file, i) => [file, Array.isArray(lists[i]) ? lists[i] : []])) as unknown as AccessData;
  return { settings, data };
}
