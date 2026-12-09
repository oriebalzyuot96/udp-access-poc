/** Returns `value` when it is one of the enum's values, else the fallback. For values read from storage. */
export function parseEnum<T extends Record<string, string>>(e: T, value: unknown, fallback: T[keyof T]): T[keyof T] {
  return (Object.values(e) as string[]).includes(value as string) ? (value as T[keyof T]) : fallback;
}
