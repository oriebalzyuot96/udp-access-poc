/**
 * The Access Management admin roles (SRS-SS-AUTHZ B.1). UDP platform roles, granted through Saviynt,
 * time-limited and activated through privileged access. A staff member without one sees only B-01.
 */
export enum AdminRole {
  PlatformAdmin = 'platform-admin',
  DomainAdmin = 'domain-admin',
  DomainOwner = 'domain-owner',
  InfoSec = 'information-security',
  Auditor = 'auditor',
  DelegationOfficer = 'delegation-officer',
}
