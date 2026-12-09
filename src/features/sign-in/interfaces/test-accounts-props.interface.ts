import type { TestAccount } from './test-account.interface';

export interface TestAccountsProps {
  title: string;
  lead: string;
  accounts: TestAccount[];
}
