import { useMemo } from 'react';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { APPROVAL_KIND_LABEL, DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { AssignmentStatus } from '../../../core/data/enums/assignment-status.enum';
import { Domain } from '../../../core/data/enums/domain.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName } from '../../../shared/ui';
import { DASH_DORMANT_BUCKETS } from '../constants/dash-dormant-buckets.constants';
import { PEOPLE_ACCESS_STATUS } from '../constants/people-access-status.constants';
import { PeopleAccessStatus } from '../enums/people-access-status.enum';
import type { DashDatum } from '../interfaces/dash-datum.interface';
import type { HomeDashboard } from '../interfaces/home-dashboard.interface';
import { personAssignmentStatus } from '../utils/person-assignment-status.util';
import { usePeopleRows } from './use-people-rows.hook';
import { useReportData } from './use-report-data.hook';

const DAY = 86_400_000;
const STATUS_ORDER: { status: PeopleAccessStatus; icon: IconName }[] = [
  { status: PeopleAccessStatus.Active, icon: IconName.CheckCircle },
  { status: PeopleAccessStatus.Expiring, icon: IconName.Clock },
  { status: PeopleAccessStatus.Suspended, icon: IconName.Pause },
  { status: PeopleAccessStatus.NoAccess, icon: IconName.Minus },
];

/** The numbers behind the admin home dashboard, counted only in the admin's domains (AC-UM-18). */
export function useHomeDashboard(): HomeDashboard {
  const { t, formatDate } = useI18n();
  const { approvals, data, sel } = useAccessStore();
  const { domains } = useAdminScope();
  const people = usePeopleRows();
  const report = useReportData();

  return useMemo(() => {
    const mine = (d: Domain | null | undefined): boolean => domains === null || (!!d && domains.includes(d));
    const days = (from: string): number => Math.round((Date.parse(sel.today) - Date.parse(from)) / DAY);

    const statusCount = (s: PeopleAccessStatus): number => people.filter((p) => p.status === s).length;
    const peopleData: DashDatum[] = STATUS_ORDER.map(({ status, icon }) => ({
      id: status,
      label: t(PEOPLE_ACCESS_STATUS[status].label),
      value: statusCount(status),
      tone: PEOPLE_ACCESS_STATUS[status].tone,
      icon,
      to: RoutePath.People,
    }));

    const waiting = approvals.filter((a) => a.status === ApprovalStatus.Waiting && mine(a.domain));
    const kinds = [...new Set(waiting.map((a) => a.kind))];
    const approvalData = kinds
      .map((kind) => ({ id: kind, label: t(APPROVAL_KIND_LABEL[kind]), value: waiting.filter((a) => a.kind === kind).length, to: RoutePath.Approvals }))
      .sort((a, b) => b.value - a.value);

    const active = data.assignments.filter((a) => personAssignmentStatus(a, sel.today) === AssignmentStatus.Active);
    const domainOf = (roleId: string): Domain | undefined => sel.findRole(roleId)?.domain;
    const domainData = Object.values(Domain)
      .filter((d) => mine(d))
      .map((d) => ({ id: d, label: t(DOMAIN_LABEL[d]), value: active.filter((a) => domainOf(a.roleId) === d).length, to: RoutePath.Roles }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);

    let denials: DashDatum[] | null = null;
    let dormant: DashDatum[] | null = null;
    if (report) {
      const inScope = report.denials.filter((d) => mine(d.domain));
      denials = Array.from({ length: 7 }, (_, i) => {
        const iso = new Date(Date.parse(sel.today) - (6 - i) * DAY).toISOString().slice(0, 10);
        return { id: iso, label: formatDate(iso).slice(0, 5), value: inScope.filter((d) => d.date === iso).reduce((n, d) => n + d.count, 0), to: RoutePath.Reports };
      });
      const activeIds = new Set(active.filter((a) => mine(domainOf(a.roleId))).map((a) => a.id));
      const uses = report.lastUse.filter((u) => activeIds.has(u.assignmentId));
      const used = uses.filter((u) => u.lastUsed !== null).map((u) => days(u.lastUsed as string));
      let floor = -1;
      dormant = DASH_DORMANT_BUCKETS.map((b) => {
        const value = used.filter((d) => d > floor && d <= b.max).length;
        floor = b.max;
        return { id: b.id, label: t(b.label), value, to: RoutePath.Reports };
      });
      dormant.push({ id: 'never', label: t('dash.bucket.never'), value: uses.length - used.length, to: RoutePath.Reports });
    }

    const healthy = statusCount(PeopleAccessStatus.Active);
    return { healthy, staff: people.length, people: peopleData, approvals: approvalData, domains: domainData, denials, dormant };
  }, [approvals, data.assignments, domains, formatDate, people, report, sel, t]);
}
