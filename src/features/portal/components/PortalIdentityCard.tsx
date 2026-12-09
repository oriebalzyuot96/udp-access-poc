import type { ReactNode } from 'react';
import type { Person } from '../../../core/data/interfaces/person.interface';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiAvatar, UiAvatarSize, UiBadge, UiCard, UiTone } from '../../../shared/ui';
import { PUBLIC_TYPE_LABEL } from '../constants/public-type-label.constants';
import type { CustomerStatus } from '../interfaces/customer-status.interface';
import { publicUserType } from '../utils/public-user-type.util';

/**
 * Who is signed in and for whom they act, laid out like the person card of wireframe B-05:
 * avatar, name and one line of facts; the state and the identity provider at the end.
 */
export function PortalIdentityCard({ person, status, actingAs, action }: { person: Person; status: CustomerStatus; actingAs: string; action?: ReactNode }) {
  const { t, local } = useI18n();
  const type = publicUserType(person, status);
  return (
    <UiCard className="portal-id">
      <UiAvatar name={local(person.name)} src={person.avatar} size={UiAvatarSize.Lg} />
      <div className="portal-id__main">
        <h2 className="portal-id__name">{local(person.name)}</h2>
        <p className="portal-id__facts">
          {t(PUBLIC_TYPE_LABEL[type])} · <span dir="ltr">{status.loa}</span> · {t('portal.id.actingAs', { who: actingAs })}
        </p>
      </div>
      <div className="portal-id__side">
        <UiBadge tone={UiTone.Success}>{t('portal.id.signedIn')}</UiBadge>
        <span className="portal-id__provider">{t(status.loa === 'LOCAL' ? 'portal.id.providerLocal' : 'portal.id.providerUaePass')}</span>
        {action}
      </div>
    </UiCard>
  );
}
