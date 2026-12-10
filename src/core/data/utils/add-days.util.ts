/** The ISO date (yyyy-mm-dd) that is the given number of calendar days after the given ISO date. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
}
