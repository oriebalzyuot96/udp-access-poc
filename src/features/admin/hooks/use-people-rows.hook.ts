import { useMemo } from 'react';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';
import type { PeopleRow } from '../interfaces/people-row.interface';
import { peopleAccessStatus } from '../utils/people-access-status.util';

/**
 * The staff the signed-in admin may see (B-03, AC-UM-11, AC-UM-12, AC-UM-18). A domain admin or owner sees only people
 * who hold a role or have a request waiting in their domains; a person with neither is not returned (AC-UM-12), even with
 * no access at all. Platform administrators see everyone, so new joiners can still be followed up. Only the
 * assignments in the admin's domains are counted.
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
      const requested = domains !== null && data.approvals.some((a) => a.subjectId === person.id && a.status === ApprovalStatus.Waiting && !!a.domain && domains.includes(a.domain));
      if (domains !== null && mine.length === 0 && !requested) continue;
      const roleDomains = mine.map((a) => sel.findRole(a.roleId)?.domain).filter((d): d is Domain => !!d);
      const set = new Set<Domain>(person.homeDomain ? [person.homeDomain, ...roleDomains] : roleDomains);
      rows.push({ person, assignments: mine, hiddenCount: all.length - mine.length, status: mine.length ? status : PeopleAccessStatus.NoAccess, domains: [...set] });
    }
    return rows;
  }, [data.people, data.approvals, sel, domains]);
}
