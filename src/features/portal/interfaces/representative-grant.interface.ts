import type { RepresentativeRole } from '../enums/representative-role.enum';

/** A grant made by the owner in the portal: who, which role, limited to which service, until when (FR-EST-04). */
export interface RepresentativeGrant {
  id: string;
  personId: string;
  role: RepresentativeRole;
  /** A task id, or '' for every service of the establishment. */
  service: string;
  until: string;
}
