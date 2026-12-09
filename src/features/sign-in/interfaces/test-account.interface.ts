/** A row of the "test accounts" box: what it is, and what clicking it fills in. */
export interface TestAccount {
  id: string;
  title: string;
  detail: string;
  avatar?: string;
  onPick: () => void;
}
