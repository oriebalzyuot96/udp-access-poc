/** The approval subject of one portal group entry: portal|permission. */
export function portalEntrySubject(portal: string, permission: string): string {
  return `${portal}|${permission}`;
}
