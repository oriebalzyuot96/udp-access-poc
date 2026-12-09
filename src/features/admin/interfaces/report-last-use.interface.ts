/** When an assignment was last used in a decision that allowed something. */
export interface ReportLastUse {
  assignmentId: string;
  /** yyyy-mm-dd; null when never used. */
  lastUsed: string | null;
}
