import { SENSITIVITY_LABEL, SENSITIVITY_TONE } from '../../../core/authz/constants/labels.constants';
import { Exposure } from '../../../core/data/enums/exposure.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiBadge, UiTag } from '../../../shared/ui';
import type { PermissionCardProps } from '../interfaces/permission-card-props.interface';
import '../styles/services.scss';

/** One action a service registered: what it does, how sensitive it is, who can reach it, what governs it. */
export function PermissionCard({ permission, policies }: PermissionCardProps) {
  const { t, local } = useI18n();
  return (
    <li className={`perm perm--${permission.sensitivity}`}>
      <div className="perm__head">
        <h4 className="perm__name">{local(permission.name)}</h4>
        <UiBadge tone={SENSITIVITY_TONE[permission.sensitivity]}>{t(SENSITIVITY_LABEL[permission.sensitivity])}</UiBadge>
      </div>
      <code className="perm__key" dir="ltr">{permission.key}</code>
      <dl className="perm__meta">
        <div>
          <dt>{t('services.portals')}</dt>
          <dd className="u-cluster">{permission.exposure.map((e) => <UiBadge key={e}>{t(e === Exposure.Internal ? 'services.internal' : 'services.external')}</UiBadge>)}</dd>
        </div>
        {policies.length > 0 && (
          <div>
            <dt>{t('services.policies')}</dt>
            <dd className="u-cluster">{policies.map((id) => <UiTag key={id}>{id}</UiTag>)}</dd>
          </div>
        )}
      </dl>
    </li>
  );
}
