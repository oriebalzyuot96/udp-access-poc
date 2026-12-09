import type { Domain } from '../../../core/data/enums/domain.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { BirthrightApprover } from '../enums/birthright-approver.enum';
import type { BirthrightStatus } from '../enums/birthright-status.enum';
import type { BirthrightGrant } from './birthright-grant.interface';

/**
 * One version of a birthright rule: a designation (optionally a minimum grade) in an organization unit,
 * or a unit and everything below it, mapped to roles of one domain (SRS-SS-AUTHZ 5.14, AS-BRT-01).
 */
export interface BirthrightRule {
  /** This version's id. */
  id: string;
  /** The rule across its versions. */
  ruleKey: string;
  version: number;
  domain: Domain;
  /** The designation (job title), as HR sends it. */
  title: LocalText;
  /** Lowest grade the rule applies to; null for any grade. */
  minGrade: number | null;
  unitId: string;
  /** Also every unit below unitId. */
  includeBelow: boolean;
  grants: BirthrightGrant[];
  status: BirthrightStatus;
  /** This version retires the rule: on approval it grants nothing any more. */
  retires: boolean;
  /** The maker, a person id. */
  createdBy: string;
  /** Last change of status, yyyy-mm-dd. */
  date: string;
  /** Approvals already given on this version. */
  approvedBy: BirthrightApprover[];
}
