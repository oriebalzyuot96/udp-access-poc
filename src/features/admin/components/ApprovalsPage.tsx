import { useState } from 'react';
import { APPROVAL_KIND_LABEL, APPROVAL_STATUS_LABEL, APPROVAL_STATUS_TONE, SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import type { Approval } from '../../../core/data/interfaces/approval.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { Page } from '../../layout/components/Page';
import { UiBadge, UiEmptyState, UiRowList, UiSegmented } from '../../../shared/ui';
import { InboxFilter } from '../enums/inbox-filter.enum';

const FILTERS: { value: InboxFilter; label: TranslationKey; test: (a: Approval, me: string | undefined) => boolean }[] = [
  { value: InboxFilter.ForMe, label: 'approvals.forMe', test: (a, me) => a.status === ApprovalStatus.Waiting && a.submittedBy !== me },
  { value: InboxFilter.Mine, label: 'approvals.mine', test: (a, me) => a.submittedBy === me },
  { value: InboxFilter.All, label: 'approvals.all', test: () => true },
];

/** Wireframe B-07: what waits for me, what I submitted, and everything. */
export function ApprovalsPage() {
  const { t, local, formatDate } = useI18n();
  const { person } = useSession();
  const { approvals, sel } = useAccessStore();
  const [filter, setFilter] = useState<InboxFilter>(InboxFilter.ForMe);
  const test = FILTERS.find((f) => f.value === filter)?.test ?? (() => true);
  const shown = approvals.filter((a) => test(a, person?.id));

  return (
    <Page title={t('approvals.title')} lead={t('approvals.lead')} source="Wireframe B-07">
      <UiSegmented label={t('approvals.filter')} value={filter} onChange={setFilter} options={FILTERS.map((f) => ({ value: f.value, label: t(f.label) }))} />
      {shown.length === 0 ? (
        <UiEmptyState text={t('approvals.empty')} />
      ) : (
        <UiRowList
          live
          rows={shown.map((a) => ({
            id: a.id,
            title: local(a.title),
            to: routeTo(RoutePath.Approval, { id: a.id }),
            meta: `${t(APPROVAL_KIND_LABEL[a.kind])} · ${t('approvals.by', { name: local(sel.findPerson(a.submittedBy)?.name ?? { en: '', ar: '' }) })} · ${formatDate(a.submittedAt)}`,
            end: (
              <>
                <UiBadge tone={SENSITIVITY_TONE[a.risk]}>{t('approvals.risk', { level: t(SENSITIVITY_LABEL[a.risk]) })}</UiBadge>
                <UiBadge tone={APPROVAL_STATUS_TONE[a.status]}>{t(APPROVAL_STATUS_LABEL[a.status])}</UiBadge>
              </>
            ),
          }))}
        />
      )}
    </Page>
  );
}
