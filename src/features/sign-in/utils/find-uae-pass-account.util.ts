import type { UaePassAccount } from '../interfaces/uae-pass-account.interface';

const digits = (s: string): string => s.replace(/\D/g, '');

/** Finds the account an Emirates ID, email or mobile number (05x… or 9715x…) belongs to, as UAE PASS would. */
export function findUaePassAccount(accounts: UaePassAccount[], typed: string): UaePassAccount | undefined {
  const text = typed.trim().toLowerCase();
  if (!text) return undefined;
  if (text.includes('@')) return accounts.find((a) => a.email.toLowerCase() === text);
  let number = digits(text);
  if (number.startsWith('00')) number = number.slice(2);
  if (number.startsWith('05')) number = `971${number.slice(1)}`;
  return accounts.find((a) => (a.emiratesId && digits(a.emiratesId) === number) || a.mobile === number || (a.unifiedNumber && digits(a.unifiedNumber) === number));
}
