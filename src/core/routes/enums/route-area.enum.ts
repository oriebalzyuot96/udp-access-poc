export enum RouteArea {
  /** Anyone; no sign-in needed. */
  Public = 'public',
  /** Staff with an Access Management role (Admin Portal). */
  Admin = 'admin',
  /** Customers (public portal). */
  Portal = 'portal',
  /** Anyone signed in, staff or customer. */
  Shared = 'shared',
}
