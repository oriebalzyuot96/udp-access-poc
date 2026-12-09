import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** Buckets for how long ago active access was last used (AS-RPT-02), from recent to never. `max` is in days. */
export const DASH_DORMANT_BUCKETS: { id: string; label: TranslationKey; max: number }[] = [
  { id: 'recent', label: 'dash.bucket.recent', max: 30 },
  { id: 'month', label: 'dash.bucket.month', max: 90 },
  { id: 'old', label: 'dash.bucket.old', max: Number.POSITIVE_INFINITY },
];
