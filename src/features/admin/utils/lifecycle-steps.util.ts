import { REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { LifecycleKind } from '../../../core/data/enums/lifecycle-kind.enum';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import type { AccessData } from '../../../core/data/interfaces/access-data.interface';
import type { LifecycleEvent } from '../../../core/data/interfaces/lifecycle-event.interface';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import type { LifecycleStep } from '../interfaces/lifecycle-step.interface';

interface StepTools {
  t: (key: TranslationKey, values?: Record<string, string | number>) => string;
  local: (text: LocalText) => string;
  formatDateTime: (iso: string) => string;
  roleName: (id: string) => string;
  personName: (id: string) => string;
}

const HOUR_MS = 3_600_000;
const plusHours = (iso: string, hours: number): string => new Date(new Date(iso).getTime() + hours * HOUR_MS).toISOString();

/**
 * What one identity or assignment event did, step by step, with the time each step takes effect (UC-05 to UC-07,
 * AS-ASG-09 to 11, AC-01 to AC-04, AC-19). Read from the data after the event, so the counts are what happened.
 */
export function lifecycleSteps(e: LifecycleEvent, data: AccessData, tools: StepTools): LifecycleStep[] {
  const { t, formatDateTime, roleName, personName } = tools;
  const now = formatDateTime(e.at);
  const withinHour = formatDateTime(plusHours(e.at, 1));
  const mine = data.assignments.filter((a) => a.personId === e.personId);
  switch (e.kind) {
    case LifecycleKind.Joiner:
      return [
        { text: t('lc.step.joinerAccount'), when: now },
        { text: t('lc.step.joinerBirthright', { role: roleName(e.roleId ?? '') }), when: now },
        { text: t('lc.step.joinerSees'), when: now },
      ];
    case LifecycleKind.Mover: {
      const from = e.fromRegion ? t(REGION_LABEL[e.fromRegion]) : '';
      const suspended = mine.filter((a) => a.status === AssignmentStatus.Suspended && a.checkedAt === e.at).length;
      const moved = mine.filter((a) => a.status !== AssignmentStatus.Ended && a.scope.kind === ScopeKind.Everywhere).length;
      return [
        { text: t('lc.step.moverSent', { region: e.toRegion ? t(REGION_LABEL[e.toRegion]) : '' }), when: now },
        { text: t('lc.step.moverSuspended', { count: suspended, region: from }), when: now },
        { text: t('lc.step.moverOrder'), when: now },
        { text: t('lc.step.moverMoved', { count: moved }), when: now },
        { text: t('lc.step.moverRecords', { region: from }), when: now },
        { text: t('lc.step.moverReview'), when: withinHour },
      ];
    }
    case LifecycleKind.Leaver: {
      const at = e.urgent ? now : t('lc.endOfDay', { date: tools.formatDateTime(`${e.at.slice(0, 10)}T19:59:00Z`) });
      const ended = mine.filter((a) => a.status === AssignmentStatus.Ended && a.end === e.at.slice(0, 10)).length;
      return [
        { text: t(e.urgent ? 'lc.step.leaverUrgent' : 'lc.step.leaverNormal'), when: at },
        { text: t('lc.step.leaverDisabled'), when: at },
        { text: t('lc.step.leaverSessions'), when: at },
        { text: t('lc.step.leaverEnded', { count: ended }), when: at },
        { text: t('lc.step.leaverJobs'), when: at },
      ];
    }
    case LifecycleKind.SaviyntRemoved: {
      const a = data.assignments.find((x) => x.id === e.assignmentId);
      return [
        { text: t('lc.step.removed', { role: a ? roleName(a.roleId) : '' }), when: now },
        { text: t('lc.step.reachesUdp'), when: withinHour },
        { text: t('lc.step.removedRefused'), when: withinHour },
      ];
    }
    case LifecycleKind.SaviyntGranted:
      return [
        { text: t('lc.step.grantedApproved', { role: roleName(e.roleId ?? ''), name: personName(e.approvedBy ?? '') }), when: now },
        { text: t('lc.step.reachesUdp'), when: withinHour },
        { text: t('lc.step.grantedUse'), when: withinHour },
      ];
    case LifecycleKind.Cutover:
      return [];
  }
}
