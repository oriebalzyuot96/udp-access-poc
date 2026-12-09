/** One line in an approval item's history. A rejected item keeps its history (B.6.8). */
export enum ApprovalEventKind {
  Submitted = 'submitted',
  Approved = 'approved',
  ChangesRequested = 'changes-requested',
  Rejected = 'rejected',
  Withdrawn = 'withdrawn',
  Published = 'published',
}
