import type { Person } from '../../../core/data/interfaces/person.interface';

/** DGE tenant domain used for the simulated work e-mails. Sample value only. */
const DOMAIN = 'adafsa.gov.ae';

/** A work e-mail made from the English name: "Fatima Saeed Al Mansoori" → fatima.almansoori@adafsa.gov.ae. */
export function staffUpn(person: Person): string {
  const words = person.name.en.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean);
  const first = words[0] ?? person.id;
  const last = words.length > 1 ? words[words.length - 1] : '';
  const before = words.length > 2 ? words[words.length - 2] : '';
  const family = before === 'al' ? `al${last}` : last;
  return `${family ? `${first}.${family}` : first}@${DOMAIN}`;
}
