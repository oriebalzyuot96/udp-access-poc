import { SOURCE_LABEL, APPROVAL_KIND_LABEL, APPROVAL_STATUS_LABEL } from '../../../core/authz/constants/labels.constants';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import type { Assignment } from '../../../core/data/interfaces/assignment.interface';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName } from '../../../shared/ui';
import { PERSON_SUSPEND_REASON } from '../constants/person-suspend-reason.constants';
import type { PersonHistoryEntry } from '../interfaces/person-history-entry.interface';
import { personAssignmentStatus } from '../utils/person-assignment-status.util';

/** B-05 history: assignments given, suspended and ended, approval items and audit events about the person; newest first. */
export function usePersonHistory(person: Person, assignments: Assignment[]): PersonHistoryEntry[] {
  const { t, local } = useI18n();
  const { approvals, audit, sel } = useAccessStore();
  const roleName = (id: string): string => local(sel.findRole(id)?.name ?? { en: id, ar: id });
  const who = (id: string): string => local(sel.findPerson(id)?.name ?? { en: id, ar: id });
  const entries: PersonHistoryEntry[] = [];

  for (const a of assignments) {
    entries.push({ id: `${a.id}-start`, at: a.start, icon: IconName.Plus, text: t('person.history.granted', { role: roleName(a.roleId) }), meta: t(SOURCE_LABEL[a.source]) });
    const status = personAssignmentStatus(a, sel.today);
    if (status === AssignmentStatus.Suspended && a.checkedAt) {
      entries.push({ id: `${a.id}-suspended`, at: a.checkedAt, icon: IconName.Pause, text: t('person.history.suspended', { role: roleName(a.roleId) }), meta: a.suspendedReason ? t(PERSON_SUSPEND_REASON[a.suspendedReason]) : undefined });
    }
    if (status === AssignmentStatus.Ended && a.end) {
      entries.push({ id: `${a.id}-ended`, at: a.end, icon: IconName.Minus, text: t('person.history.ended', { role: roleName(a.roleId) }) });
    }
  }
  for (const a of approvals.filter((x) => x.subjectId === person.id)) {
    entries.push({ id: a.id, at: a.submittedAt, icon: IconName.Inbox, text: local(a.title), meta: `${t(APPROVAL_KIND_LABEL[a.kind])} · ${t(APPROVAL_STATUS_LABEL[a.status])} · ${t('approvals.by', { name: who(a.submittedBy) })}` });
  }
  for (const e of audit.filter((x) => x.kind === AuditKind.SignIn && x.actorId === person.id)) {
    entries.push({ id: e.id, at: e.at, icon: IconName.Key, text: t('person.history.signIn') });
  }
  if (person.lastSignIn && !entries.some((e) => e.at === person.lastSignIn)) {
    entries.push({ id: 'last-sign-in', at: person.lastSignIn, icon: IconName.Key, text: t('person.history.signIn') });
  }
  return entries.sort((x, y) => y.at.localeCompare(x.at));
}
