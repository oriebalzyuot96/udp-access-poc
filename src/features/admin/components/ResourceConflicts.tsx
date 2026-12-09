import type { ConflictRule } from '../../../core/data/interfaces/conflict-rule.interface';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiBadge, UiEmptyState, UiSection, UiTable, UiTag, UiTone } from '../../../shared/ui';
import { ROLE_SAME_HOLDER_CONFLICTS } from '../constants/role-same-holder-conflicts.constants';

/**
 * AS-CAT-06: the conflicting actions declared with the resource, each pair with its mode: same holder (no role or person
 * may hold both) or same record (one person may hold both, but never act twice on one record).
 */
export function ResourceConflicts({ actions }: { actions: string[] }) {
  const { t, local } = useI18n();
  const { data } = useAccessStore();
  const touches = (c: ConflictRule): boolean => actions.includes(c.first) || actions.includes(c.second);
  const rows = [
    ...ROLE_SAME_HOLDER_CONFLICTS.filter(touches).map((rule) => ({ rule, sameHolder: true })),
    ...data.conflicts.filter(touches).map((rule) => ({ rule, sameHolder: false })),
  ];
  const title = t('resource.conflicts');
  return (
    <UiSection card icon={IconName.Alert} title={title} lead={t('resource.conflictsLead')}>
      {rows.length === 0 ? (
        <UiEmptyState text={t('resource.conflictsNone')} />
      ) : (
        <UiTable
          caption={title}
          rows={rows}
          rowKey={(r) => r.rule.id}
          columns={[
            { id: 'rule', header: t('resource.conflicts.rule'), rowHeader: true, primary: true, cell: (r) => local(r.rule.name) },
            { id: 'pair', header: t('resource.conflicts.pair'), cell: (r) => <span className="u-cluster"><UiTag>{r.rule.first}</UiTag><UiTag>{r.rule.second}</UiTag></span> },
            { id: 'mode', header: t('resource.conflicts.mode'), cell: (r) => <UiBadge tone={r.sameHolder ? UiTone.Danger : UiTone.Warning}>{t(r.sameHolder ? 'resource.conflicts.sameHolder' : 'resource.conflicts.sameRecord')}</UiBadge> },
            { id: 'message', header: t('resource.conflicts.message'), cell: (r) => local(r.rule.message) },
          ]}
        />
      )}
    </UiSection>
  );
}
