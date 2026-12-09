import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { ApproverKind } from '../../../core/data/enums/approver-kind.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { BirthrightApprover } from '../enums/birthright-approver.enum';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import type { BirthrightRule } from '../interfaces/birthright-rule.interface';
import { latestApproval } from './latest-approval.util';

const approverOf = (kind: ApproverKind): BirthrightApprover => (kind === ApproverKind.InfoSec ? BirthrightApprover.InfoSec : BirthrightApprover.SecondAdmin);

/**
 * The rule versions as the approvals inbox has decided them: the steps already approved show as given; an approved
 * item publishes the version (or retires the rule) and retires the version it replaces; changes requested, rejected
 * or withdrawn send it back to its maker as a draft.
 */
export function birthrightRulesWithApprovals(rules: BirthrightRule[], approvals: readonly Approval[]): BirthrightRule[] {
  const decided = rules.map((r) => {
    if (r.status !== BirthrightStatus.InApproval) return r;
    const item = latestApproval(approvals, ApprovalKind.BirthrightRule, r.id);
    if (!item) return r;
    const approvedBy = item.steps.filter((s) => s.decidedBy).map((s) => approverOf(s.approver));
    const date = (item.history[item.history.length - 1]?.at ?? r.date).slice(0, 10);
    if (item.status === ApprovalStatus.Waiting) return { ...r, approvedBy };
    if (item.status === ApprovalStatus.Approved) return { ...r, approvedBy, status: r.retires ? BirthrightStatus.Retired : BirthrightStatus.Published, date };
    return { ...r, approvedBy: [], status: BirthrightStatus.Draft, date };
  });
  const done = decided.filter((r, i) => rules[i]?.status === BirthrightStatus.InApproval && (r.status === BirthrightStatus.Published || r.status === BirthrightStatus.Retired));
  if (!done.length) return decided;
  return decided.map((r) =>
    r.status === BirthrightStatus.Published && done.some((d) => d.ruleKey === r.ruleKey && d.version > r.version) ? { ...r, status: BirthrightStatus.Retired, date: done.find((d) => d.ruleKey === r.ruleKey)?.date ?? r.date } : r,
  );
}
