import type { NestedDictionary } from '../types/nested-dictionary.type';

/**
 * Turns a nested translation file into dotted keys, the way the code asks for texts:
 * { shell: { menu: 'Open the menu' } } → { 'shell.menu': 'Open the menu' }; a group's own text under "_"
 * becomes the group's key.
 */
export function flattenDictionary(nested: NestedDictionary, prefix = '', out: Record<string, string> = {}): Record<string, string> {
  for (const [key, value] of Object.entries(nested)) {
    const path = key === '_' ? prefix : prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out[path] = value;
    else flattenDictionary(value, path, out);
  }
  return out;
}
