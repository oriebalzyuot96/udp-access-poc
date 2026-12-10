import { useApprovalAccess } from '../hooks/use-approval-access.hook';
import { ACTION_LABEL, ADMIN_ROLE_LABEL, PAGE_CLAIMS } from '../../../core/authz/constants/page-claims.constants';
import { userPermissions } from '../../../core/authz/services/permission.service';
import { canSeePage } from '../../../core/authz/utils/page-access.util';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { RouteArea } from '../../../core/routes/enums/route-area.enum';
import { APPROVAL_KIND_LABEL, DOMAIN_LABEL, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { ROUTES, routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Link } from 'react-router';
import { Page } from '../../layout/components/Page';
import {
  IconName,
  UiButton,
  UiButtonVariant,
  UiEmptyState,
  UiInlineAlert,
  UiRowList,
  UiSection,
  UiStatGrid,
  UiTable,
  UiTag,
  UiBadge,
  UiTone,
} from '../../../shared/ui';
import { SaviyntFindingKind } from '../enums/saviynt-finding-kind.enum';
import { useHomeRegistrationAlerts } from '../hooks/use-home-registration-alerts.hook';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import { useApprovalText } from '../hooks/use-approval-text.hook';
import { personIsExpiring } from '../utils/person-is-expiring.util';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';

import '../styles/home.scss';
import { HomePrivilegedAccess } from './HomePrivilegedAccess';

const DAY_MS = 86_400_000;

/** How many items of the queue the home page shows. */
const QUEUE_TOP = 5;

/**
 * Wireframe B-02: what waits for me, five counters and the top of the queue. Every counter keeps only the person's
 * domains, and items the person submitted never count as waiting for them (maker-checker).
 */
export function HomePage() {
  const { t, local } = useI18n();
  const { person } = useSession();
  const { approvals, data, sel } = useAccessStore();
  const { domains, role } = useAdminScope();
  const approvalAccess = useApprovalAccess();
  const saviynt = useSaviynt();
  const registrationAlerts = useHomeRegistrationAlerts();

  // An item with no known domain counts only for roles that see every domain.
  const mine = (domain: Domain | null): boolean => domains === null || (domain !== null && domains.includes(domain));
  const waiting = approvals.filter((a) => a.status === ApprovalStatus.Waiting && mine(a.domain));
  // The same rule as the approvals inbox (B-07): only items whose current step this person may decide, never their own.
  const forMe = approvals.filter((a) => approvalAccess.inScope(a) && approvalAccess.canDecide(a));
  const submittedByMe = waiting.filter((a) => a.submittedBy === person?.id).length;
  const notInSaviynt = (saviynt?.findings ?? []).filter((f) => f.kind === SaviyntFindingKind.NotInSaviynt && mine(sel.findRole(f.roleId)?.domain ?? null));
  const expiring = data.assignments.filter((a) => personIsExpiring(a, sel.today) && mine(sel.findRole(a.roleId)?.domain ?? null));
  const alerts = registrationAlerts.filter((s) => mine(s.domain));

  // SRS-SS-AUTHZ B.1: the admin pages in this user's permission list, and the actions held on each.
  const held = userPermissions(person);
  const myPages = ROUTES.filter((r) => r.area === RouteArea.Admin && r.nav && canSeePage(r.path, person)).flatMap((r) => {
    const claim = PAGE_CLAIMS[r.path];
    const actions = claim ? held.find((p) => p.pageKey === claim.pageKey)?.actions ?? [] : [];
    return r.nav ? [{ path: r.path, label: r.nav.label, icon: r.nav.icon, actions }] : [];
  });

  const { personName: name } = useApprovalText();
  const daysWaiting = (a: Approval): number => Math.max(0, Math.floor((Date.parse(sel.today) - Date.parse(a.submittedAt)) / DAY_MS));
  const queue = forMe;
  const canInbox = canSeePage(RoutePath.Approvals, person);

  return (
    <Page title={t('home.title', { name: person ? local(person.name) : '' })} lead={t('home.lead')} source="Wireframe B-02">
      <UiStatGrid
        label={t('home.stats')}
        items={[
          { id: 'waiting', value: queue.length, label: t('home.stat.waiting') },
          { id: 'submitted', value: submittedByMe, label: t('home.stat.submitted') },
          { id: 'registration', value: alerts.length, label: t('home.stat.registration') },
          { id: 'not-in-saviynt', value: notInSaviynt.length, label: t('home.stat.notInSaviynt') },
          { id: 'expiring', value: expiring.length, label: t('home.stat.expiring') },
        ]}
      />
      {domains !== null && <p className="u-muted">{t('home.scopeNote', { domains: domains.map((d) => t(DOMAIN_LABEL[d])).join(t('common.listSeparator')) })}</p>}

      <UiSection
        title={t('home.myPages')}
        icon={IconName.Shield}
        lead={role ? t('home.myPagesLead', { role: t(ADMIN_ROLE_LABEL[role]) }) : undefined}
        actions={role ? <UiBadge tone={UiTone.Info}>{t(ADMIN_ROLE_LABEL[role])}</UiBadge> : undefined}
        collapsible
        defaultOpen={false}
        toggleLabel={(open) => t(open ? 'common.hide' : 'common.show')}
      >
        <AidLabel kind={AidKind.Reviewer} />
        <UiRowList rows={myPages.map((p) => ({ id: p.path, icon: p.icon, title: t(p.label), to: p.path, end: <span className="u-cluster">{p.actions.map((a) => <UiTag key={a}>{t(ACTION_LABEL[a])}</UiTag>)}</span> }))} />
      </UiSection>

      <UiSection
        title={t('home.waitingForYou')}
        icon={IconName.Inbox}
        lead={queue.length > QUEUE_TOP ? t('home.queueTop', { shown: QUEUE_TOP, count: queue.length }) : undefined}
        actions={canInbox ? <UiButton to={RoutePath.Approvals} variant={UiButtonVariant.Secondary} icon={IconName.Inbox}>{t('home.openInbox')}</UiButton> : undefined}
      >
        {queue.length === 0 ? (
          <UiEmptyState text={t('home.nothingWaiting')} />
        ) : (
          // B-02: Type, Item, Submitted by, Risk, Waiting; each item opens its approval.
          <UiTable<Approval>
            caption={t('home.waitingForYou')}
            rows={queue.slice(0, QUEUE_TOP)}
            rowKey={(a) => a.id}
            columns={[
              { id: 'kind', header: t('approvals.col.kind'), cell: (a) => t(APPROVAL_KIND_LABEL[a.kind]) },
              { id: 'item', header: t('approvals.col.item'), rowHeader: true, primary: true, cell: (a) => <Link className="home-queue__link" to={routeTo(RoutePath.Approval, { id: a.id })}>{local(a.title)}</Link> },
              { id: 'by', header: t('home.col.submittedBy'), cell: (a) => name(a.submittedBy) },
              { id: 'risk', header: t('approvals.col.risk'), cell: (a) => <UiBadge tone={SENSITIVITY_TONE[a.risk]}>{t(SENSITIVITY_LABEL[a.risk])}</UiBadge> },
              { id: 'waiting', header: t('approvals.col.waiting'), cell: (a) => t('approvals.days', { count: daysWaiting(a) }) },
            ]}
          />
        )}
        {submittedByMe > 0 && <UiInlineAlert>{t('home.yourSubmissions', { count: submittedByMe })}</UiInlineAlert>}
      </UiSection>

      <HomePrivilegedAccess />

      <UiInlineAlert icon={IconName.Info}>{t('home.saviyntNote')}</UiInlineAlert>
    </Page>
  );
}
