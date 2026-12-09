import type { Audience } from '../enums/audience.enum';

/** A job or service with its own managed identity (SRS-SS-IAMAUTH 10.4). */
export interface WorkloadClient {
  clientId: string;
  audience: Audience;
  roles: string[];
}
