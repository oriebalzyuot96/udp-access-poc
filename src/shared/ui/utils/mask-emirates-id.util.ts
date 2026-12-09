/** An Emirates ID number: 784-YYYY-NNNNNNN-C, with or without dashes. */
const EMIRATES_ID = /\b784-?\d{4}-?\d{7}-?\d\b/g;

/**
 * Shows only the last 4 digits of an Emirates ID, keeping its layout: 784-1990-1234567-1 → •••-••••-••••567-1 (NFR-09).
 * The full number never appears on a screen; it is still sent where a service needs it.
 */
export function maskEmiratesId(value: string): string {
  const total = value.replace(/\D/g, '').length;
  let seen = 0;
  return value.replace(/\d/g, (d) => (++seen > total - 4 ? d : '•'));
}

/** Masks every Emirates ID found in a text (a token summary, a test-account line). */
export function maskEmiratesIdsIn(text: string): string {
  return text.replace(EMIRATES_ID, maskEmiratesId);
}
