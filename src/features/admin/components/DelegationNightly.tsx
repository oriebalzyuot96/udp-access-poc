import { ActionType } from '../../../core/authz/enums/action-type.enum';
import { PageKey } from '../../../core/authz/enums/page-key.enum';
import { usePermission } from '../../../core/authz/hooks/use-permission.hook';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { IconName, UiBadge, UiButton, UiButtonSize, UiSection, UiTable, UiTone } from '../../../shared/ui';
import { AidLabel } from '../../layout/components/AidLabel';
import { AidKind } from '../../layout/enums/aid-kind.enum';
import { DELEGATION_NIGHTLY } from '../constants/delegation-nightly.constants';

type NightlyRow = (typeof DELEGATION_NIGHTLY)[number];

const SAYS: Record<NightlyRow['serviceSays'], TranslationKey> = {
  ended: 'nightly.says.ended',
  'other-role': 'nightly.says.otherRole',
  missing: 'nightly.says.missing',
};

/**
 * AS-DLG-08: last night’s comparison with the Delegation service. Where the service no longer holds a delegation that
 * is still active here, the delegation is ended here too and audited; the Delegation service stays the source.
 */
export function DelegationNightly({ ended, onEnd }: { ended: Set<string>; onEnd: (id: string) => void }) {
  const { t, local, formatDate } = useI18n();
  const { data, sel } = useAccessStore();
  const { can } = usePermission();
  const mayEnd = can(PageKey.AdminDelegations, ActionType.Reconcile);
  const name = (row: NightlyRow): string => {
    const d = data.delegations.find((x) => x.id === row.delegationId);
    const p = d ? sel.findPerson(d.personId) : undefined;
    const e = d ? sel.findEstablishment(d.establishmentId) : undefined;
    return `${p ? local(p.name) : row.delegationId} · ${e ? local(e.name) : ''}`;
  };

  return (
    <UiSection card icon={IconName.Rotate} title={t('nightly.title')} lead={t('nightly.lead')}>
      <AidLabel kind={AidKind.Sample} text={t('nightly.sample')} />
      <UiTable<NightlyRow>
        caption={t('nightly.title')}
        rows={DELEGATION_NIGHTLY}
        rowKey={(r) => r.delegationId}
        columns={[
          { id: 'who', header: t('nightly.col.who'), rowHeader: true, primary: true, cell: name },
          { id: 'here', header: t('nightly.col.here'), cell: (r) => (ended.has(r.delegationId) ? t('nightly.here.ended') : t('nightly.here.active')) },
          { id: 'service', header: t('nightly.col.service'), cell: (r) => t(SAYS[r.serviceSays], { date: formatDate(r.serviceDate) }) },
          {
            id: 'action', header: t('nightly.col.action'),
            cell: (r) => ended.has(r.delegationId)
              ? <UiBadge tone={UiTone.Success}>{t('nightly.done')}</UiBadge>
              : mayEnd ? <UiButton size={UiButtonSize.Sm} icon={IconName.XCircle} onClick={() => onEnd(r.delegationId)}>{t('nightly.end')}</UiButton> : '—',
          },
        ]}
      />
    </UiSection>
  );
}
