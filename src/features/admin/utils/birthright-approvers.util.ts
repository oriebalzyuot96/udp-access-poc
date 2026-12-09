import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { BirthrightApprover } from '../enums/birthright-approver.enum';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';

/** A second admin of the domain always; InfoSec too when the version grants a high-risk role (AS-BRT-02). */
export function birthrightApprovers(rule: BirthrightRule, risk: Sensitivity): BirthrightApprover[] {
  return !rule.retires && risk === Sensitivity.High ? [BirthrightApprover.SecondAdmin, BirthrightApprover.InfoSec] : [BirthrightApprover.SecondAdmin];
}
