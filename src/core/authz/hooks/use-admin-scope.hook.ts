import { useSession } from '../../session/providers/SessionProvider';
import type { Domain } from '../../data/enums/domain.enum';
import { AdminRole } from '../enums/admin-role.enum';

/**
 * The domains the signed-in admin works in (SRS-SS-AUTHZ B.1 "own domain", FRS 9.5).
 * domains is null for roles that see every domain. inScope(d) filters lists by domain.
 */
export function useAdminScope() {
  const { person } = useSession();
  const domains: Domain[] | null = person?.adminDomains?.length ? person.adminDomains : null;
  return {
    role: person?.adminRole ?? null,
    domains,
    inScope: (domain: Domain | string): boolean => domains === null || domains.includes(domain as Domain),
    /** B.1: the delegation officer's Reports show delegations only. */
    delegationsOnly: person?.adminRole === AdminRole.DelegationOfficer,
  };
}
