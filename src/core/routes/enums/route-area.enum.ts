export enum RouteArea {
  /** Anyone; no sign-in needed. */
  Public = 'public',
  /** Staff with an Access Management role (Admin Portal). */
  Admin = 'admin',
  /** Anyone signed in (reviewer aids). */
  Shared = 'shared',
}
