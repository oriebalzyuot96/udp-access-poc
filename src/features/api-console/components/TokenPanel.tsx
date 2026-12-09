import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { useHttp } from '../../../core/http/providers/HttpProvider';
import { IconName, UiButton, UiButtonVariant, UiEmptyState, UiKeyValue, UiSection } from '../../../shared/ui';

/** The session's current access token, decoded, with a button to make it expire. */
export function TokenPanel() {
  const { t, formatDateTime } = useI18n();
  const { claims, expireToken } = useHttp();

  return (
    <UiSection title={t('api.token')} icon={IconName.Lock} lead={t('api.tokenLead')} card>
      {!claims ? (
        <UiEmptyState icon={IconName.Lock} text={t('api.noToken')} />
      ) : (
        <>
          <UiKeyValue
            items={[
              { id: 'sub', label: 'sub', value: claims.sub },
              { id: 'aud', label: 'aud', value: claims.aud },
              { id: 'iss', label: 'iss', value: claims.iss },
              { id: 'amr', label: 'amr', value: claims.amr.join(', ') },
              { id: 'scp', label: 'scp', value: claims.scp || '—' },
              { id: 'exp', label: 'exp', value: formatDateTime(new Date(claims.exp * 1000).toISOString()) },
            ]}
          />
          <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Alert} onClick={expireToken}>
            {t('api.expire')}
          </UiButton>
        </>
      )}
    </UiSection>
  );
}
