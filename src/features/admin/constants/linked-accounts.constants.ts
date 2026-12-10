/**
 * IAM AC-18: staff members who also have a customer account. The two are separate identities in separate tenants;
 * nothing a person holds as staff is ever available from the customer account or the public portal.
 */
export const LINKED_CUSTOMER_ACCOUNTS: Record<string, string> = {
  'p-omar': 'p-omar-c',
};
