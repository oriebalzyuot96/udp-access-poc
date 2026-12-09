/**
 * Fields that carry text in both languages. public/data/en/*.json and public/data/ar/*.json hold the same
 * structure with plain text; the loader joins these fields into { en, ar } and keeps every other field as it is.
 */
export const BILINGUAL_FIELDS: ReadonlySet<string> = new Set(['name', 'title', 'changes', 'message', 'capacity', 'note', 'orgUnit', 'label', 'summary', 'text']);

/** Under these keys a bilingual field name means something else and stays plain ('*' = everything below). */
export const PLAIN_UNDER: Readonly<Record<string, readonly string[] | '*'>> = {
  fields: ['name'],
  data: '*',
};
