/** What sign-in pages pass each other in router state (never in the URL): a prefilled identifier, and what comes next. */
export interface SignInRouteState {
  identifier?: string;
  /** 'link': after signing in, go on to linking UAE PASS. */
  next?: 'link';
}
