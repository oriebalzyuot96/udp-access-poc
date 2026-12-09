import type { PimStatus } from '../enums/pim-status.enum';

export interface PimActivation {
  id: string;
  role: string;
  hours: number;
  reason: string;
  ticket: string;
  status: PimStatus;
  requestedBy: string;
  approvedBy: string | null;
  expiresAt: string | null;
}
