import type { DotKeys } from './dot-keys.type';

/**
 * The words live in public/i18n/en.json and public/i18n/ar.json, nested by area (shell, signIn, a11y…),
 * and are loaded at start, so they can be changed without building the app. The English file is the
 * list of keys: a key missing there is a type error in the code. Keys are dotted paths: 'shell.menu'.
 */
export type TranslationKey = DotKeys<typeof import('../../../../public/i18n/en.json')>;
