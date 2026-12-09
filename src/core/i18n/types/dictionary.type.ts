import type { TranslationKey } from './translation-key.type';

export type Dictionary = Partial<Record<TranslationKey, string>>;
