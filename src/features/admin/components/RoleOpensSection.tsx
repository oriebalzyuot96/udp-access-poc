import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiRowList, UiSection } from '../../../shared/ui';
import { ROLE_SCREEN_LABEL } from '../constants/role-screen-label.constants';
import type { RoleOpensSectionProps } from '../interfaces/role-opens-section-props.interface';

/** AS-NFR-07: before submitting, the builder shows which screens and business tasks the role opens. */
export function RoleOpensSection({ analysis }: RoleOpensSectionProps) {
  const { t, local } = useI18n();
  const screenName = (id: string): string => (ROLE_SCREEN_LABEL[id] ? t(ROLE_SCREEN_LABEL[id]) : id);
  const allScreens = [...new Set(analysis.screens.flatMap((s) => s.screens))];
  return (
    <UiSection title={t('builder.opens')} lead={t('builder.opens.lead', { tasks: analysis.tasks.length, screens: allScreens.length })} icon={IconName.Eye} card live>
      {analysis.tasks.length === 0 ? (
        <p className="u-muted">{t('builder.opens.empty')}</p>
      ) : (
        <UiRowList
          label={t('builder.opens')}
          rows={analysis.screens.map(({ task, screens }) => ({
            id: task.id,
            icon: IconName.Grid,
            title: local(task.name),
            meta: screens.length ? t('builder.opens.screens', { screens: screens.map(screenName).join(t('common.listSeparator')) }) : t('builder.opens.noScreens'),
          }))}
        />
      )}
      {analysis.fields.length > 0 && (
        <p className="u-muted">{t('builder.opens.fields', { fields: analysis.fields.map((f) => local(f.label)).join(t('common.listSeparator')) })}</p>
      )}
    </UiSection>
  );
}
