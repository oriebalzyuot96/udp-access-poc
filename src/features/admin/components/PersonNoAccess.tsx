import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { ApprovalStatus } from '../../../core/data/enums/approval-status.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { routeTo } from '../../../core/routes/constants/routes.constants';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiButton, UiButtonVariant, UiEmptyState, UiInlineAlert, UiRowList, UiSection, UiTone } from '../../../shared/ui';
import { BirthrightStatus } from '../enums/birthright-status.enum';
import type { PersonViewProps } from '../interfaces/person-view-props.interface';
import { personExpectedBirthright } from '../utils/person-expected-birthright.util';

/**
 * Wireframe B-04: no assignment; the birthright role expected from the designation (pending until Saviynt applies it);
 * open requests; and, only where interim mode is on for the domain, the interim option (AS-ASG-05, AC-UM-16).
 */
export function PersonNoAccess({ row, interimDomain, canPropose, birthright }: PersonViewProps) {
  const { t, local, formatDate } = useI18n();
  const { approvals, sel } = useAccessStore();
  const { person } = row;
  const rules = personExpectedBirthright(person, birthright);
  const pending = approvals
    .filter((a) => a.subjectId === person.id && a.status === ApprovalStatus.Waiting)
    .map((a) => ({ id: a.id, title: local(a.title), meta: formatDate(a.submittedAt) }));

  return (
    <div className="u-stack">
      <UiSection title={t('person.assignments')} icon={IconName.Layers} card>
        <UiEmptyState icon={IconName.Lock} title={t('people.status.noAccess')} text={t('person.noAccess')} />
      </UiSection>

      <UiSection title={t('person.birthright')} icon={IconName.Flag} card lead={t('person.birthrightLead')}>
        {rules.length === 0 ? (
          <p className="u-muted">{t('person.birthrightNone')}</p>
        ) : (
          <UiRowList
            rows={rules.flatMap((rule) =>
              rule.grants.map(({ roleId }) => {
                const role = sel.findRole(roleId);
                const published = rule.status === BirthrightStatus.Published;
                return {
                  id: `${rule.id}-${roleId}`,
                  title: role ? local(role.name) : roleId,
                  to: role ? routeTo(RoutePath.Role, { id: role.id }) : undefined,
                  meta: `${local(rule.title)} · ${t('person.version', { version: rule.version })}`,
                  end: <UiBadge tone={published ? UiTone.Info : UiTone.Warning}>{t(published ? 'person.birthrightPending' : 'person.birthrightRuleWaiting')}</UiBadge>,
                };
              }),
            )}
          />
        )}
      </UiSection>

      <UiSection title={t('person.requests')} icon={IconName.Inbox} card>
        {pending.length === 0 ? <p className="u-muted">{t('person.requestsNone')}</p> : <UiRowList rows={pending.map((p) => ({ ...p, end: <UiBadge tone={UiTone.Warning}>{t('person.pendingApproval')}</UiBadge> }))} />}
      </UiSection>

      {interimDomain ? (
        <UiSection title={t('person.interim')} icon={IconName.Clock} card>
          <UiInlineAlert tone={UiTone.Warning}>{t('person.interimOn', { domain: t(DOMAIN_LABEL[interimDomain.domain]), date: formatDate(interimDomain.date) })}</UiInlineAlert>
          {canPropose && (
            <p>
              <UiButton to={routeTo(RoutePath.Interim, { id: person.id })} icon={IconName.UserPlus} variant={UiButtonVariant.Secondary}>{t('person.proposeInterim')}</UiButton>
            </p>
          )}
        </UiSection>
      ) : (
        <UiInlineAlert>{t('person.saviyntOnly')}</UiInlineAlert>
      )}
    </div>
  );
}
