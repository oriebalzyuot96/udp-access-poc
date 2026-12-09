import { DOMAIN_LABEL } from '../../../core/authz/constants/labels.constants';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { Domain } from '../../../core/data/enums/domain.enum';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { UiDropdown } from '../../../shared/ui';

/** The domain filter of a report: only the reader's domains are offered; hidden when there is only one. */
export function ReportDomainFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useI18n();
  const scope = useAdminScope();
  const domains = Object.values(Domain).filter((d) => scope.inScope(d));
  if (domains.length < 2) return null;
  return (
    <UiDropdown
      label={t('reports.domain')}
      value={value}
      emptyLabel={t('reports.allDomains')}
      onChange={onChange}
      options={domains.map((d) => ({ value: d, label: t(DOMAIN_LABEL[d]) }))}
    />
  );
}
