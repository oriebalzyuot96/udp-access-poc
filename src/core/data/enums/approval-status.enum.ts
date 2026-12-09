/** Where an approval item stands. Changes requested and withdrawn send the subject back to Draft for the maker. */
export enum ApprovalStatus {
  Waiting = 'waiting',
  Approved = 'approved',
  Rejected = 'rejected',
  ChangesRequested = 'changes-requested',
  Withdrawn = 'withdrawn',
}
