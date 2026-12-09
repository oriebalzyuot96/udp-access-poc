/** The answer of POST /api/identity/classify (SRS-SS-IAMAUTH 4.4). */
export interface ClassifyResult {
  customer_type: string;
  checks: string[];
  can_submit: boolean;
}
