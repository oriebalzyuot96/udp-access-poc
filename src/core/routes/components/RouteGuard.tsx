import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { UserPopulation } from '../../data/enums/user-population.enum';
import { useSession } from '../../session/providers/SessionProvider';
import { AREA_HOME } from '../constants/routes.constants';
import { RouteArea } from '../enums/route-area.enum';
import { RoutePath } from '../enums/route-path.enum';

/** Sends people to sign-in, or to their own area, when a route belongs to another area. */
export function RouteGuard({ area, children }: { area: RouteArea; children: ReactNode }) {
  const { person } = useSession();
  if (area === RouteArea.Public) return <>{children}</>;
  if (!person) return <Navigate to={RoutePath.SignIn} replace />;
  if (area === RouteArea.Shared) return <>{children}</>;
  const own = person.population === UserPopulation.Customer ? RouteArea.Portal : RouteArea.Admin;
  if (own !== area) return <Navigate to={AREA_HOME[own]} replace />;
  return <>{children}</>;
}
