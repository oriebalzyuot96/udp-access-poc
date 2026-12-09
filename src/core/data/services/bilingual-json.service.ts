import { BILINGUAL_FIELDS, PLAIN_UNDER } from '../constants/bilingual-fields.constants';

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const isObject = (v: Json | undefined): v is { [key: string]: Json } => typeof v === 'object' && v !== null && !Array.isArray(v);

function staysPlain(parent: string | undefined, key: string): boolean {
  const rule = parent === undefined ? undefined : PLAIN_UNDER[parent];
  return rule === '*' || (rule !== undefined && rule.includes(key));
}

/** Joins an English and an Arabic copy of one data file: bilingual fields become { en, ar }; Arabic falls back to English. */
export function joinLanguages(en: Json, ar: Json | undefined, parent?: string): Json {
  if (Array.isArray(en)) return en.map((item, i) => joinLanguages(item, Array.isArray(ar) ? ar[i] : undefined, parent));
  if (!isObject(en)) return en;
  const arObject = isObject(ar) ? ar : {};
  const below = parent !== undefined && PLAIN_UNDER[parent] === '*' ? parent : undefined;
  return Object.fromEntries(
    Object.entries(en).map(([key, value]) => {
      const other = arObject[key];
      if (BILINGUAL_FIELDS.has(key) && !below && !staysPlain(parent, key)) {
        if (typeof value === 'string') return [key, { en: value, ar: typeof other === 'string' && other ? other : value }];
        if (Array.isArray(value) && value.every((x) => typeof x === 'string')) {
          return [key, value.map((x, i) => ({ en: x, ar: Array.isArray(other) && typeof other[i] === 'string' ? other[i] : x }))];
        }
      }
      return [key, joinLanguages(value, other, below ?? key)];
    }),
  );
}

async function getJson(path: string, signal?: AbortSignal): Promise<Json> {
  const response = await fetch(`${import.meta.env.BASE_URL}${path}`, { signal, cache: 'no-cache' });
  if (!response.ok) throw Object.assign(new Error(`Could not load ${path} (${response.status})`), { file: path, status: response.status });
  return (await response.json()) as Json;
}

/** Loads public/data/en/{file}.json and public/data/ar/{file}.json and joins them. A missing Arabic file falls back to English. */
export async function loadBilingualJson<T>(file: string, signal?: AbortSignal): Promise<T> {
  const [en, ar] = await Promise.all([getJson(`data/en/${file}.json`, signal), getJson(`data/ar/${file}.json`, signal).catch(() => undefined)]);
  return joinLanguages(en, ar) as T;
}
