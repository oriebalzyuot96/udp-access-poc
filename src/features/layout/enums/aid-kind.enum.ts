/** Why something on screen is not part of the specified system (coverage report section 4, "keep-aid"). */
export enum AidKind {
  /** A simulated screen of another system (identity provider, Saviynt, the old application). */
  Simulation = 'simulation',
  /** A tool for the reviewer, opened by link; not a screen of the system. */
  Reviewer = 'reviewer',
  /** A sample value or service the documents do not name. */
  Sample = 'sample',
  /** For testing only: production goes straight to the identity provider. */
  TestOnly = 'test-only',
  /** A proposal that waits for an agreement or a decision. */
  Proposal = 'proposal',
  /** A demonstration that writes nothing to the real system. */
  Demo = 'demo',
  Enhancement = 'enhancement',
}
