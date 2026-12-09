import { APPROVAL_KIND_LABEL } from '../../../core/authz/constants/labels.constants';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import { RoleStatus } from '../../../core/data/enums/role-status.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { routeTo } from '../../../core/routes/constants/routes.constants';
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
} from '../../../shared/ui';

const START_CARDS: { to: RoutePath; icon: IconName; title: TranslationKey; text: TranslationKey }[] = [
  { to: RoutePath.RoleNew, icon: IconName.Layers, title: 'home.card.role', text: 'home.card.role.text' },
  { to: RoutePath.Simulator, icon: IconName.Flask, title: 'home.card.simulator', text: 'home.card.simulator.text' },
  { to: RoutePath.Services, icon: IconName.Grid, title: 'home.card.services', text: 'home.card.services.text' },
];

/** Wireframe B-02: what waits for me, a few figures, and where to start. */
export function HomePage() {
  const { t, local, formatDate } = useI18n();
  const { person } = useSession();
  const { approvals, roles, data, sel } = useAccessStore();
  const waiting = approvals.filter((a) => a.status === ApprovalStatus.Waiting);
  const forMe = waiting.filter((a) => a.submittedBy !== person?.id);
  const mine = waiting.length - forMe.length;

  return (
    <Page title={t('home.title', { name: person ? local(person.name) : '' })} lead={t('home.lead')} source="Wireframe B-02">
      <UiStatGrid
        label={t('home.stats')}
        items={[
          { id: 'waiting', value: forMe.length, label: t('home.stat.waiting') },
          { id: 'roles', value: roles.filter((r) => r.status === RoleStatus.Published).length, label: t('home.stat.roles') },
          { id: 'permissions', value: data.permissions.length, label: t('home.stat.permissions') },
          { id: 'people', value: new Set(data.assignments.map((a) => a.personId)).size, label: t('home.stat.people') },
          { id: 'delegations', value: data.delegations.filter((d) => d.status === DelegationStatus.Active).length, label: t('home.stat.delegations') },
        ]}
      />

      <UiSection title={t('home.waitingForYou')} icon={IconName.Inbox}>
        {forMe.length === 0 ? (
          <UiEmptyState text={t('home.nothingWaiting')} />
        ) : (
          <UiRowList
            rows={forMe.map((a) => ({
              id: a.id,
              title: local(a.title),
              to: routeTo(RoutePath.Approval, { id: a.id }),
              meta: `${t(APPROVAL_KIND_LABEL[a.kind])} · ${t('approvals.by', { name: local(sel.findPerson(a.submittedBy)?.name ?? { en: '', ar: '' }) })} · ${formatDate(a.submittedAt)}`,
              end: <UiTag>{a.id}</UiTag>,
            }))}
          />
        )}
        {mine > 0 && <UiInlineAlert>{t('home.yourSubmissions', { count: mine })}</UiInlineAlert>}
      </UiSection>

      <UiSection title={t('home.start')} icon={IconName.ArrowEnd}>
        <PageGrid>
          {START_CARDS.map((card) => (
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
