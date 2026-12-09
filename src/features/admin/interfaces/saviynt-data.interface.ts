import type { SaviyntConnector } from './saviynt-connector.interface';
import type { SaviyntDomain } from './saviynt-domain.interface';
import type { SaviyntFinding } from './saviynt-finding.interface';
import type { SaviyntRun } from './saviynt-run.interface';

/** public/data/{en,ar}/saviynt.json: a simulated view of the DGE Saviynt connector. Birthright rules live in birthright.json. */
export interface SaviyntData {
  connector: SaviyntConnector;
  domains: SaviyntDomain[];
  findings: SaviyntFinding[];
  runs: SaviyntRun[];
}
