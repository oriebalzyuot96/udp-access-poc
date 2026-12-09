/** Who may act on one step of an approval path (B.5). */
export enum ApproverKind {
  /** A second administrator of the step's domain: its domain admins and owners, never the maker. */
  DomainAdmin = 'domain-admin',
  /** The owner of the step's domain (data owner, role owner). */
  DomainOwner = 'domain-owner',
  InfoSec = 'information-security',
  PlatformAdmin = 'platform-admin',
}
