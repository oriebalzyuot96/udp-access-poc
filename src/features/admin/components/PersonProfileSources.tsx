import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiSection, UiTable } from '../../../shared/ui';
import { PROFILE_SOURCES } from '../constants/profile-sources.constants';
import type { ProfileSourceRow } from '../interfaces/profile-source-row.interface';

/** FRS-UDP-UM 11.2 / UM-FR-006: who owns each item of the profile, where it comes from and who may change it. */
export function PersonProfileSources() {
  const { t } = useI18n();
  const title = t('profile.title');
  return (
    <UiSection title={title} icon={IconName.Info} lead={t('profile.lead')} collapsible defaultOpen={false} toggleLabel={(open) => t(open ? 'common.hide' : 'common.show')}>
      <UiTable<ProfileSourceRow>
        caption={title}
        rows={PROFILE_SOURCES}
        rowKey={(r) => r.id}
        columns={[
          { id: 'item', header: t('profile.col.item'), rowHeader: true, primary: true, cell: (r) => t(r.item) },
          { id: 'source', header: t('profile.col.source'), cell: (r) => t(r.source) },
          { id: 'changedBy', header: t('profile.col.changedBy'), cell: (r) => t(r.changedBy) },
          { id: 'seenBy', header: t('profile.col.seenBy'), cell: (r) => t(r.seenBy) },
        ]}
      />
    </UiSection>
  );
}
