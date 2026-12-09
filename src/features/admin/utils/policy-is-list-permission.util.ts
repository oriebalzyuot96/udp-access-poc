/** A read permission backs lists and searches, so its policies must become query filters (B.4, AS-DEC-07). */
export function policyIsListPermission(permissionKey: string): boolean {
  return permissionKey.endsWith(':read');
}
