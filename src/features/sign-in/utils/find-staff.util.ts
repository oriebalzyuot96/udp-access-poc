import type { StaffAccount } from '../interfaces/staff-account.interface';

/**
 * Finds the staff accounts that match what was typed: the full work e-mail, the part before @, or a name
 * (English or Arabic). An exact e-mail wins; otherwise every account whose name contains the text.
 */
export function findStaff(accounts: StaffAccount[], typed: string): StaffAccount[] {
  const text = typed.trim().toLowerCase();
  if (!text) return [];
  const exact = accounts.filter((a) => a.upn === text || a.upn.split('@')[0] === text);
  if (exact.length) return exact;
  if (text.includes('@')) return [];
  return accounts.filter((a) => a.person.name.en.toLowerCase().includes(text) || a.person.name.ar.includes(typed.trim()));
}
