import { useCallback } from 'react';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { AREA_HOME } from '../../../core/routes/constants/routes.constants';
import { RouteArea } from '../../../core/routes/enums/route-area.enum';

/** Where a staff member lands after signing in: the admin home (B-02). Public users have their own portal. */
export function useHomeAfterSignIn(): (person: Person) => string {
  return useCallback((_person: Person) => AREA_HOME[RouteArea.Admin], []);
}
