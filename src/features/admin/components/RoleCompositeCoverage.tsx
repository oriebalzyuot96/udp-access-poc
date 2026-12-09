import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiInlineAlert, UiTone } from '../../../shared/ui';
import { TaskShareStatus } from '../enums/task-share-status.enum';
import { TaskSourceKind } from '../enums/task-source-kind.enum';
import { useServiceCatalogue } from '../hooks/use-service-catalogue.hook';
import { useTaskShares } from '../hooks/use-task-shares.hook';

const COVERED: ReadonlySet<TaskShareStatus> = new Set([TaskShareStatus.OwnDomain, TaskShareStatus.Shareable, TaskShareStatus.Approved]);

/**
 * AS-CMP-03: holding a composite operation never grants the permissions it depends on. For each composite operation in
 * the role, list what it needs and warn about any permission the role does not cover (its share is requested or refused).
 */
export function RoleCompositeCoverage({ taskIds }: { taskIds: string[] }) {
  const { t, local } = useI18n();
  const { findTask } = useServiceCatalogue();
  const { shareOf } = useTaskShares();
  const composites = taskIds.map(findTask).filter((task) => task?.sourceKind === TaskSourceKind.Service);
  if (composites.length === 0) return null;
  return (
    <>
      {composites.map((task) => {
        if (!task) return null;
        const missing = task.requires.filter((p) => !COVERED.has(shareOf(task, p)));
        const name = local(task.name);
        const needs = task.requires.join(t('common.listSeparator'));
        return missing.length > 0 ? (
          <UiInlineAlert key={task.id} tone={UiTone.Warning} live>{t('builder.composite.missing', { task: name, missing: missing.join(t('common.listSeparator')) })}</UiInlineAlert>
        ) : (
          <UiInlineAlert key={task.id} icon={IconName.Info}>{t('builder.composite.covered', { task: name, needs })}</UiInlineAlert>
        );
      })}
    </>
  );
}
