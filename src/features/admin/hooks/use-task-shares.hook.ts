import { ApprovalKind } from '../../../core/data/enums/approval-kind.enum';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { Sensitivity } from '../../../core/data/enums/sensitivity.enum';
import { useApprovalActions } from '../../../core/data/hooks/use-approval-actions.hook';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { TaskShareStatus } from '../enums/task-share-status.enum';
import { TaskStatus } from '../enums/task-status.enum';
import type { TaskDetail } from '../interfaces/task-detail.interface';
import { latestApproval } from '../utils/latest-approval.util';
import { useApprovalAccess } from './use-approval-access.hook';

const PIPELINE = 'pipeline';
const subject = (taskId: string, permission: string): string => `${taskId}|${permission}`;
const UNRESOLVED: ReadonlySet<TaskShareStatus> = new Set([TaskShareStatus.Requested, TaskShareStatus.Refused]);

/**
 * Share requests (B.6.11, AS-TSK-04): each is an item in the approvals inbox (kind share request, raised by the release
 * pipeline), decided by the data owner of the owning domain there or on the Business tasks page, with the same store action.
 */
export function useTaskShares() {
  const { approvals, sel } = useAccessStore();
  const actions = useApprovalActions();
  const access = useApprovalAccess();

  const itemOf = (task: TaskDetail, permission: string): Approval | undefined => latestApproval(approvals, ApprovalKind.ShareRequest, subject(task.id, permission));

  /** The share status of a permission a task uses: own domain, shareable, or the request and its answer in the inbox. */
  const shareOf = (task: TaskDetail, permission: string): TaskShareStatus => {
    if (permission.split(':')[0] === task.domain) return TaskShareStatus.OwnDomain;
    const item = itemOf(task, permission);
    if (item) {
      if (item.status === ApprovalStatus.Approved) return TaskShareStatus.Approved;
      if (item.status === ApprovalStatus.Waiting) return TaskShareStatus.Requested;
      return TaskShareStatus.Refused;
    }
    return task.shares.find((s) => s.permission === permission)?.status ?? TaskShareStatus.Shareable;
  };

  /** The task status once the answers are counted: all required shares answered yes makes it active. */
  const statusOf = (task: TaskDetail): TaskStatus => {
    if (task.status !== TaskStatus.WaitingShare) return task.status;
    const waiting = task.requires.some((p) => UNRESOLVED.has(shareOf(task, p)));
    if (waiting) return TaskStatus.WaitingShare;
    return task.pending ? TaskStatus.WaitingOwners : TaskStatus.Active;
  };

  /** The waiting item of a requested share; raised for the pipeline when the data has none yet. */
  const ensureItem = (task: TaskDetail, permission: string): Approval | null => {
    const found = itemOf(task, permission);
    if (found?.status === ApprovalStatus.Waiting) return found;
    const p = sel.findPermission(permission);
    const name = p?.name ?? { en: permission, ar: permission };
    return actions.submitApproval({
      kind: ApprovalKind.ShareRequest,
      subjectId: subject(task.id, permission),
      title: { en: `Share: ${task.name.en} needs “${name.en}”`, ar: `مشاركة: «${task.name.ar}» تحتاج «${name.ar}»` },
      domain: permission.split(':')[0] as Domain,
      risk: p?.sensitivity ?? Sensitivity.Low,
      submittedBy: PIPELINE,
      changes: [{ en: `The task “${task.name.en}” needs ${permission}`, ar: `تحتاج المهمة «${task.name.ar}» إلى ${permission}` }],
      diff: [{ change: DiffChange.Added, text: { en: `The task may use “${name.en}” of another domain`, ar: `يمكن للمهمة استخدام «${name.ar}» من نطاق آخر` } }],
    });
  };

  /** May the signed-in person answer this request now (data owner of the owning domain, not the maker)? */
  const mayAnswer = (task: TaskDetail, permission: string): boolean => {
    const item = itemOf(task, permission);
    return item ? access.canDecide(item) : shareOf(task, permission) === TaskShareStatus.Requested;
  };

  /** Approves or refuses the request through the store; a refusal records the given comment. */
  const decide = (task: TaskDetail, permission: string, answer: TaskShareStatus.Approved | TaskShareStatus.Refused, note: string): boolean => {
    const item = ensureItem(task, permission);
    if (!item) return false;
    if (answer === TaskShareStatus.Approved) actions.approve(item.id);
    else actions.reject(item.id, note);
    return true;
  };

  return { shareOf, statusOf, decide, mayAnswer, itemOf };
}
