import type { CustomerStatus } from './customer-status.interface';

export interface PortalServicesProps {
  status: CustomerStatus;
  /** How many establishments the person may act for now. */
  establishments: number;
}
