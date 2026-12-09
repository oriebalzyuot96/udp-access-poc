/** Where a domain's staff assignments come from (SRS-SS-AUTHZ 5.3, DR-17). */
export enum SaviyntDomainMode {
  /** Saviynt is live for the domain and is the only way in. */
  Saviynt = 'saviynt',
  /** Saviynt is not live yet; the interim form is used until the cut-over date. */
  Interim = 'interim',
}
