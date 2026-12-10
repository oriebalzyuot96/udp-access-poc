/** What the simulated Saviynt tab opens on (SRS-SS-AUTHZ B-01, B-04, B-05). */
export enum SaviyntSimMode {
  /** A new access request, UDP preselected. */
  Request = 'request',
  /** A person’s UDP access as Saviynt holds it. */
  Person = 'person',
}
