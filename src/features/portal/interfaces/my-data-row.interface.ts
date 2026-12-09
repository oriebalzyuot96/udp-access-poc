/** One item of personal data UDP holds about the customer, its source, and whether it is corrected here (FR-DP-05). */
export interface MyDataRow {
  id: string;
  label: string;
  value: string;
  source: string;
  /** False when the value comes from UAE PASS or ICP and is corrected there. */
  correctable: boolean;
}
