import { useMemo } from 'react';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';
import type { PeopleRow } from '../interfaces/people-row.interface';
import { peopleAccessStatus } from '../utils/people-access-status.util';

/**
 * The staff the signed-in admin may see (B-03, AC-UM-11, AC-UM-18). A domain admin or owner sees people who hold
 * something in their domains, and people with no access at all (so new joiners can be followed up); only the
 * assignments in their domains are counted.
 */
export function usePeopleRows(): PeopleRow[] {
  const { data, sel } = useAccessStore();
  const { domains } = useAdminScope();
  return useMemo(() => {
    const rows: PeopleRow[] = [];
    for (const person of data.people) {
      if (person.population !== UserPopulation.Staff) continue;
      const all = sel.assignmentsOf(person.id);
      const mine = all.filter((a) => {
        const role = sel.findRole(a.roleId);
        return domains === null || (!!role && domains.includes(role.domain));
      });
      const status = peopleAccessStatus(mine, sel.today);
      if (domains !== null && mine.length === 0 && all.length > 0) continue;
      const roleDomains = mine.map((a) => sel.findRole(a.roleId)?.domain).filter((d): d is Domain => !!d);
      const set = new Set<Domain>(person.homeDomain ? [person.homeDomain, ...roleDomains] : roleDomains);
      rows.push({ person, assignments: mine, hiddenCount: all.length - mine.length, status: mine.length ? status : PeopleAccessStatus.NoAccess, domains: [...set] });
    }
    return rows;
  }, [data.people, sel, domains]);
}
