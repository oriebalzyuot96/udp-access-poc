import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** "Wireframe B-15 · SRS-SS-AUTHZ 5.4" → the reference in the page language (document ids stay as written). */
export function localizeSource(source: string, t: (key: TranslationKey) => string): string {
  return source
    .replace(/Wireframes/g, t('source.wireframes'))
    .replace(/Wireframe/g, t('source.wireframe'))
    .replace(/steps/g, t('source.steps'));
}
