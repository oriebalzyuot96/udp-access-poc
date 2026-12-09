import { DiffChange } from '../../../core/data/enums/diff-change.enum';
import type { AccessData } from '../../../core/data/interfaces/access-data.interface';
import type { Role } from '../../../core/data/interfaces/role.interface';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import type { TranslationParams } from '../../../core/i18n/types/translation-params.type';
import type { RoleDiffLine } from '../interfaces/role-diff-line.interface';

/** What a role item changes against the published version (or everything, for a new role). B.6.8. */
export function roleDiff(before: Role | null, after: Role, data: AccessData, t: (key: TranslationKey, params?: TranslationParams) => string, local: (text: LocalText) => string): RoleDiffLine[] {
  const lines: RoleDiffLine[] = [];
  const add = (id: string, change: DiffChange, text: string): void => {
    lines.push({ id, change, text });
  };
  const list = (key: string, was: string[], now: string[], label: (id: string) => string, added: TranslationKey, removed: TranslationKey): void => {
    now.filter((x) => !was.includes(x)).forEach((x) => add(`${key}+${x}`, DiffChange.Added, t(added, { name: label(x) })));
    was.filter((x) => !now.includes(x)).forEach((x) => add(`${key}-${x}`, DiffChange.Removed, t(removed, { name: label(x) })));
  };
  const taskName = (id: string): string => {
    const task = data.tasks.find((x) => x.id === id);
    return task ? local(task.name) : id;
  };
  const permName = (key: string): string => {
    const p = data.permissions.find((x) => x.key === key);
    return p ? `${local(p.name)} (${key})` : key;
  };

  if (before && (before.name.en !== after.name.en || before.name.ar !== after.name.ar)) {
    add('name', DiffChange.Changed, t('approval.diffRole.name', { from: local(before.name), to: local(after.name) }));
  }
  if (before && before.population !== after.population) add('population', DiffChange.Changed, t('approval.diffRole.population'));
  list('task', before?.tasks ?? [], after.tasks, taskName, 'approval.diffRole.taskAdded', 'approval.diffRole.taskRemoved');
  list('perm', before?.extra ?? [], after.extra, permName, 'approval.diffRole.permAdded', 'approval.diffRole.permRemoved');
  list('policy', before?.policies ?? [], after.policies, (id) => id, 'approval.diffRole.policyAdded', 'approval.diffRole.policyRemoved');
  list('scope', before?.scopeTypes ?? [], after.scopeTypes, (s) => t(s === 'everywhere' ? 'builder.scope.everywhere' : 'builder.scope.region'), 'approval.diffRole.scopeAdded', 'approval.diffRole.scopeRemoved');
  if (before && before.owner !== after.owner) add('owner', DiffChange.Changed, t('approval.diffRole.owner'));
  if (before && local(before.summary) !== local(after.summary)) add('summary', DiffChange.Changed, t('approval.diffRole.summary'));
  return lines;
}
