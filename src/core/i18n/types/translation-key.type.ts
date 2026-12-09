/**
 * The words live in public/i18n/en.json and public/i18n/ar.json and are loaded at start, so they can
 * be changed without building the app. The English file is the list of keys: a key missing there is
 * a type error in the code.
 */
export type TranslationKey = keyof typeof import('../../../../public/i18n/en.json');
