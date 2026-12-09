
/** The steps of the decision order, numbered as in SRS-SS-AUTHZ 5.4. */
export enum DecisionStep {
  CallerAndToken = 0,
  CurrentInputs = 1,
  Portal = 2,
  ActingFor = 3,
  Grant = 4,
  Scope = 5,
  Ownership = 6,
  Policies = 7,
  Conflicts = 8,
  ProtectedFields = 9,
  TraceAndAudit = 10,
}
