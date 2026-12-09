import { ACTION_LABEL, ADMIN_ROLE_LABEL, PAGE_CLAIMS } from '../../../core/authz/constants/page-claims.constants';
import { userPermissions } from '../../../core/authz/services/permission.service';
import { canSeePage } from '../../../core/authz/utils/page-access.util';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { RouteArea } from '../../../core/routes/enums/route-area.enum';
import { APPROVAL_KIND_LABEL, DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import type { Domain } from '../../../core/data/enums/domain.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { ROUTES, routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page, PageGrid } from '../../layout/components/Page';
import {
  IconName,
  UiButton,
  UiButtonVariant,
  UiCard,
  UiCardElement,
  UiCardVariant,
  UiEmptyState,
  UiInlineAlert,
  UiRowList,
  UiSection,
  UiStatGrid,
  UiTag,
  UiBadge,
  UiTone,
  type UiRow,
} from '../../../shared/ui';
import { SaviyntFindingKind } from '../enums/saviynt-finding-kind.enum';
import { useHomeRegistrationAlerts } from '../hooks/use-home-registration-alerts.hook';
import { useSaviynt } from '../hooks/use-saviynt.hook';
import { personIsExpiring } from '../utils/person-is-expiring.util';
import { HomeDashboard } from './HomeDashboard';

const START_CARDS: { to: RoutePath; icon: IconName; title: TranslationKey; text: TranslationKey }[] = [
  { to: RoutePath.RoleNew, icon: IconName.Layers, title: 'home.card.role', text: 'home.card.role.text' },
  { to: RoutePath.Simulator, icon: IconName.Flask, title: 'home.card.simulator', text: 'home.card.simulator.text' },
  { to: RoutePath.Services, icon: IconName.Grid, title: 'home.card.services', text: 'home.card.services.text' },
];

/** How many items of the queue the home page shows. */
const QUEUE_TOP = 5;

/**
 * Wireframe B-02: what waits for me, five counters and the top of the queue. Every counter keeps only the person's
 * domains, and items the person submitted never count as waiting for them (maker-checker).
 */
export function HomePage() {
  const { t, local, formatDate } = useI18n();
  const { person } = useSession();
  const { approvals, data, sel } = useAccessStore();
  const { domains, role } = useAdminScope();
  const saviynt = useSaviynt();
  const registrationAlerts = useHomeRegistrationAlerts();

  // An item with no known domain counts only for roles that see every domain.
  const mine = (domain: Domain | null): boolean => domains === null || (domain !== null && domains.includes(domain));
  const waiting = approvals.filter((a) => a.status === ApprovalStatus.Waiting && mine(a.domain));
  const forMe = waiting.filter((a) => a.submittedBy !== person?.id);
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

  const name = (id: string): string => local(sel.findPerson(id)?.name ?? { en: id, ar: id });
  const queue: UiRow[] = [
    ...forMe.map((a) => ({
      id: a.id,
      title: local(a.title),
      to: routeTo(RoutePath.Approval, { id: a.id }),
      meta: `${t(APPROVAL_KIND_LABEL[a.kind])} · ${t('approvals.by', { name: name(a.submittedBy) })} · ${formatDate(a.submittedAt)}`,
      end: <UiTag>{a.id}</UiTag>,
    })),
  ];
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
      <HomeDashboard />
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
        <UiRowList rows={myPages.map((p) => ({ id: p.path, icon: p.icon, title: t(p.label), to: p.path, end: <span className="u-cluster">{p.actions.map((a) => <UiTag key={a}>{t(ACTION_LABEL[a])}</UiTag>)}</span> }))} />
      </UiSection>

      <UiSection
        title={t('home.waitingForYou')}
        icon={IconName.Inbox}
        lead={queue.length > QUEUE_TOP ? t('home.queueTop', { shown: QUEUE_TOP, count: queue.length }) : undefined}
        actions={canInbox ? <UiButton to={RoutePath.Approvals} variant={UiButtonVariant.Secondary} icon={IconName.Inbox}>{t('home.openInbox')}</UiButton> : undefined}
      >
        {queue.length === 0 ? <UiEmptyState text={t('home.nothingWaiting')} /> : <UiRowList rows={queue.slice(0, QUEUE_TOP)} />}
        {submittedByMe > 0 && <UiInlineAlert>{t('home.yourSubmissions', { count: submittedByMe })}</UiInlineAlert>}
      </UiSection>

      <UiSection title={t('home.start')} icon={IconName.ArrowEnd}>
        <PageGrid>
          {START_CARDS.filter((card) => canSeePage(card.to, person)).map((card) => (
            <UiCard key={card.to} as={UiCardElement.Li} variant={UiCardVariant.Interactive}>
              <p className="u-muted">{t(card.text)}</p>
              <UiButton to={card.to} icon={card.icon} variant={UiButtonVariant.Secondary}>{t(card.title)}</UiButton>
            </UiCard>
          ))}
        </PageGrid>
      </UiSection>

      <UiInlineAlert icon={IconName.Info}>{t('home.saviyntNote')}</UiInlineAlert>
    </Page>
  );
}
