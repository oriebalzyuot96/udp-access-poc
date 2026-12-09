import { REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import type { Decision } from '../../../core/authz/interfaces/decision.interface';
import type { UdpRecord } from '../../../core/data/interfaces/udp-record.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, maskEmiratesIdsIn, UiBadge, UiCard, UiCardElement, UiEmptyState, UiIcon, UiKeyValue, UiTag, UiTone } from '../../../shared/ui';

/** The records a customer may read, masked fields shown as hidden (FR-DP-02, steps 3, 6, 9). */
export function PortalRecords({ items }: { items: { record: UdpRecord; decision: Decision }[] }) {
  const { t, local } = useI18n();
  const { sel } = useAccessStore();
  if (items.length === 0) return <UiEmptyState icon={IconName.Inbox} text={t('portal.empty')} />;
  return (
    <ul className="portal-records">
      {items.map(({ record, decision }) => {
        const resource = sel.findResource(record.resource);
        const masked = new Set(decision.masked.map((f) => f.name));
        return (
          <UiCard key={record.id} as={UiCardElement.Li}>
            <div className="portal-records__head">
              <h3 className="portal-records__title">{local(record.title)}</h3>
              <UiTag>{record.id}</UiTag>
            </div>
            <UiKeyValue
              items={[
                { id: 'type', label: t('portal.type'), value: resource ? local(resource.name) : record.resource },
                { id: 'region', label: t('person.region'), value: t(REGION_LABEL[record.region]) },
                ...(resource?.fields ?? []).map((f) => ({
                  id: f.name,
                  label: local(f.label),
                  value: masked.has(f.name) ? (
                    <span className="masked"><UiIcon name={IconName.EyeOff} />{t('portal.hidden')}</span>
                  ) : (
                    <span dir="ltr">{maskEmiratesIdsIn(record.fields[f.name] ?? '—')}</span>
                  ),
                })),
              ]}
            />
            {masked.size > 0 && <UiBadge tone={UiTone.Warning}>{t('portal.maskedNote')}</UiBadge>}
          </UiCard>
        );
      })}
    </ul>
  );
}
