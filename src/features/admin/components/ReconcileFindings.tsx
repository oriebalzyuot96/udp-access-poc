import { Link } from 'react-router';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiEmptyState, UiRowList, UiSection } from '../../../shared/ui';
import { RECONCILE_FINDING } from '../constants/reconcile-labels.constants';
import type { SaviyntFinding } from '../interfaces/saviynt-finding.interface';

/** Each difference the nightly reconciliation found, with a link to the person and the role (AS-ASG-03). */
export function ReconcileFindings({ findings }: { findings: SaviyntFinding[] }) {
  const { t, local } = useI18n();
  const { sel } = useAccessStore();
  return (
    <UiSection card icon={IconName.Check} title={t('saviynt.findings')} lead={t('saviynt.findingsLead')}>
      {findings.length === 0 ? (
        <UiEmptyState icon={IconName.Check} text={t('saviynt.noFindings')} />
      ) : (
        <UiRowList
          rows={findings.map((f) => {
            const person = sel.findPerson(f.personId);
            const role = sel.findRole(f.roleId);
            return {
              id: f.id,
              icon: IconName.User,
              title: person ? local(person.name) : f.personId,
              to: routeTo(RoutePath.Person, { id: f.personId }),
              meta: <><Link to={routeTo(RoutePath.Role, { id: f.roleId })}>{role ? local(role.name) : f.roleId}</Link> · {t(RECONCILE_FINDING[f.kind].text)}</>,
              end: <UiBadge tone={RECONCILE_FINDING[f.kind].tone}>{t(RECONCILE_FINDING[f.kind].outcome)}</UiBadge>,
            };
          })}
        />
      )}
    </UiSection>
  );
}
