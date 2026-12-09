/** Who must approve a birthright rule version (AS-BRT-02). */
export enum BirthrightApprover {
  /** A second administrator of the rule's domain, never the maker. */
  SecondAdmin = 'second-admin',
  /** Information Security, when the rule grants a high-risk role. */
  InfoSec = 'infosec',
}
