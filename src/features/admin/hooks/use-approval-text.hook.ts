import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import type { ApprovalStep } from '../../../core/data/interfaces/approval-step.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { APPROVAL_APPROVER_LABEL } from '../constants/approval-approver-label.constants';

const PIPELINE = 'pipeline';

/** Names shown on approval pages: the maker (a person or the release pipeline) and the approver of a step. */
export function useApprovalText() {
  const { t, local } = useI18n();
  const { sel } = useAccessStore();
  return {
    personName: (id: string | null | undefined): string => {
      if (!id) return '—';
      if (id === PIPELINE) return t('approval.maker.pipeline');
      const p = sel.findPerson(id);
      return p ? local(p.name) : id;
    },
    stepLabel: (step: Pick<ApprovalStep, 'approver' | 'domain'>): string =>
      t(APPROVAL_APPROVER_LABEL[step.approver], { domain: step.domain ? t(DOMAIN_LABEL[step.domain]) : '' }),
  };
}
