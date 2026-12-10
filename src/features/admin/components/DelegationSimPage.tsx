import { useSearchParams } from 'react-router';
import { DELEGATION_STATUS_LABEL } from '../../../core/authz/constants/labels.constants';
import { DelegationStatus } from '../../../core/data/enums/delegation-status.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiEmptyState, UiInlineAlert, UiKeyValue, UiSection, UiTone } from '../../../shared/ui';
import { Page } from '../../layout/components/Page';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { PageWidth } from '../../layout/enums/page-width.enum';
import type { DelegationCase } from '../interfaces/delegation-case.interface';

/**
 * A stand-in for the Delegation service, opened in a new tab by "Open case" on B-17. The case is managed there, not in
 * UDP (SRS-SS-AUTHZ B.6.16). Read-only: nothing here changes the POC’s data.
 */
export function DelegationSimPage() {
  const { t, local, formatDate } = useI18n();
  const [params] = useSearchParams();
  const { data, sel } = useAccessStore();
  const d = (data.delegations as DelegationCase[]).find((x) => x.id === params.get('delegation'));
  const establishment = d ? sel.findEstablishment(d.establishmentId) : undefined;
  const representative = d ? sel.findPerson(d.personId) : undefined;

  return (
    <Page aid={AidKind.Simulation} title={t('delegationSim.title')} lead={t('delegationSim.lead')} source="SRS-SS-AUTHZ B.6.16" width={PageWidth.Narrow}>
      <UiInlineAlert icon={IconName.Info}>{t('delegationSim.note')}</UiInlineAlert>
      {d ? (
        <UiSection card icon={IconName.Link} title={t('delegationSim.case', { ref: d.caseRef ?? d.id })}>
          <UiKeyValue
            items={[
              { id: 'case', label: t('delegations.case'), value: d.caseRef ?? d.id },
              { id: 'establishment', label: t('delegations.establishment'), value: establishment ? local(establishment.name) : d.establishmentId },
              { id: 'person', label: t('delegations.person'), value: representative ? local(representative.name) : d.personId },
              { id: 'capacity', label: t('delegations.capacity'), value: local(d.capacity) },
              { id: 'until', label: t('delegations.until'), value: formatDate(d.validUntil) },
              { id: 'status', label: t('delegations.status'), value: <UiBadge tone={d.status === DelegationStatus.Active ? UiTone.Success : UiTone.Neutral}>{t(DELEGATION_STATUS_LABEL[d.status])}</UiBadge> },
            ]}
          />
        </UiSection>
      ) : (
        <UiEmptyState icon={IconName.Link} text={t('delegationSim.notFound')} />
      )}
    </Page>
  );
}
