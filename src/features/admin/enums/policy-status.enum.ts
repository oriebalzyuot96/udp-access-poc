/** Where a policy version stands (SRS-SS-AUTHZ B.4 "Status"). */
export enum PolicyStatus {
  Draft = 'draft',
  InApproval = 'in-approval',
  Published = 'published',
  Retired = 'retired',
}
