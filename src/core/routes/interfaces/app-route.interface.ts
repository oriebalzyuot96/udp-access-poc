import type { RoutePath } from '../enums/route-path.enum';
import type { RouteArea } from '../enums/route-area.enum';
import type { LazyExoticComponent, ComponentType } from 'react';
import type { RouteNav } from './route-nav.interface';
import type { AppSettings } from '../../data/interfaces/app-settings.interface';

export interface AppRoute {
  path: RoutePath;
  area: RouteArea;
  page: LazyExoticComponent<ComponentType>;
  /** Present when the route has a menu entry. The menu order is the order of this list. */
  nav?: RouteNav;
  /** The route exists only when this switch is on in public/config/app-settings.json. */
  feature?: keyof AppSettings['features'];
  /** Shown without the app frame: pages that in the real system belong to the identity providers. */
  bare?: boolean;
}
