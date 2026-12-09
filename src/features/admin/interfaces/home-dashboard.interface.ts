import type { DashDatum } from './dash-datum.interface';

/** What the admin home dashboard draws, already limited to the admin's domains. */
export interface HomeDashboard {
  /** Staff in scope with active access and nothing expiring or suspended, and all staff in scope. */
  healthy: number;
  staff: number;
  people: DashDatum[];
  approvals: DashDatum[];
  domains: DashDatum[];
  /** Seven days ending today, oldest first; null while the report data loads. */
  denials: DashDatum[] | null;
  /** Last use of active access, from recent to never; null while the report data loads. */
  dormant: DashDatum[] | null;
}
