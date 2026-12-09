import type { Role } from '../../../core/data/interfaces/role.interface';
import { UserPopulation } from '../../../core/data/enums/user-population.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import type { TranslationParams } from '../../../core/i18n/types/translation-params.type';
import type { Check } from '../interfaces/check.interface';
import type { RoleAnalysis } from '../interfaces/role-analysis.interface';

/** The automatic checks of a role item (B.5: conflicts, risk, population, fields revealed, ownership policy). */
export function roleChecks(
  role: Role,
  analysis: RoleAnalysis,
  t: (key: TranslationKey, params?: TranslationParams) => string,
  local: (text: LocalText) => string,
): Check[] {
  const checks: Check[] = [];
  const unregistered = analysis.lines.filter((l) => !l.permission);
  checks.push(
    unregistered.length
      ? { id: 'registered', ok: false, text: t('approval.check.unregistered', { keys: unregistered.map((l) => l.key).join(', ') }) }
      : { id: 'registered', ok: true, text: t('approval.check.registered', { count: analysis.keys.length }) },
  );
  analysis.sameHolder.forEach((c) => checks.push({ id: `holder-${c.id}`, ok: false, text: t('approval.check.sameHolder', { id: c.id, rule: local(c.name) }) }));
  analysis.sameRecord.forEach((c) =>
    checks.push({
      id: `record-${c.rule.id}`,
      ok: true,
      text: c.policies.length
        ? t('approval.check.sameRecordPolicy', { id: c.rule.id, rule: local(c.rule.name), policies: c.policies.join(', ') })
        : t('approval.check.sameRecord', { id: c.rule.id, rule: local(c.rule.name) }),
    }),
  );
  const foreign = analysis.lines.filter((l) => l.foreign);
  if (foreign.length) checks.push({ id: 'foreign', ok: false, text: t('approval.check.foreign', { keys: foreign.map((l) => l.key).join(', ') }) });
  if (analysis.missingReasons.length) checks.push({ id: 'reasons', ok: false, text: t('approval.check.reasons', { keys: analysis.missingReasons.join(', ') }) });
  checks.push({ id: 'population', ok: true, text: t(role.population === UserPopulation.Staff ? 'approval.check.populationStaff' : 'approval.check.populationCustomer') });
  if (analysis.ownershipRequired) checks.push({ id: 'ownership', ok: true, text: t('approval.check.ownership') });
  checks.push(
    analysis.fields.length
      ? { id: 'fields', ok: true, text: t('approval.check.fields', { fields: analysis.fields.map((f) => local(f.label)).join(', ') }) }
      : { id: 'fields', ok: true, text: t('approval.check.noFields') },
  );
  if (analysis.infoSec) checks.push({ id: 'infosec', ok: true, text: t('approval.check.infoSec') });
  const shared = analysis.lines.filter((l) => l.shared);
  if (shared.length) checks.push({ id: 'shared', ok: true, text: t('approval.check.shared', { keys: shared.map((l) => l.key).join(', ') }) });
  return checks;
}
