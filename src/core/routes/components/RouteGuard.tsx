import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { UserTypeEnum } from '../../authz/enums/user-type.enum';
import { useSession } from '../../session/providers/SessionProvider';
import { AREA_HOME } from '../constants/routes.constants';
import { RouteArea } from '../enums/route-area.enum';
import { RoutePath } from '../enums/route-path.enum';

/** Sends people to sign-in when they are not signed in as staff. */
export function RouteGuard({ area, children }: { area: RouteArea; children: ReactNode }) {
  const { person } = useSession();
  if (area === RouteArea.Public) return <>{children}</>;
  if (!person) return <Navigate to={RoutePath.SignIn} replace />;
  if (area === RouteArea.Shared) return <>{children}</>;
  // This project is the private (staff) portal; a public user belongs to the public portal project.
  if (person.userTypeId !== UserTypeEnum.Internal) return <Navigate to={RoutePath.SignIn} replace />;
  if (area !== RouteArea.Admin) return <Navigate to={AREA_HOME[RouteArea.Admin]} replace />;
  return <>{children}</>;
}
