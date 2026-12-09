import type { Domain } from '../../../core/data/enums/domain.enum';
import type { SaviyntDomainMode } from '../enums/saviynt-domain-mode.enum';

export interface SaviyntDomain {
  domain: Domain;
  mode: SaviyntDomainMode;
  /** Live since (Saviynt) or planned cut-over (interim). */
  date: string;
}
