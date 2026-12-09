import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { UiTone } from '../../../shared/ui';
import { SaviyntFindingKind } from '../enums/saviynt-finding-kind.enum';
import { SaviyntRunKind } from '../enums/saviynt-run-kind.enum';

/** What each reconciliation difference means and what was done about it (AS-ASG-03). */
export const RECONCILE_FINDING: Record<SaviyntFindingKind, { text: TranslationKey; outcome: TranslationKey; tone: UiTone }> = {
  [SaviyntFindingKind.NotInSaviynt]: { text: 'saviynt.finding.notInSaviynt', outcome: 'saviynt.outcome.suspended', tone: UiTone.Danger },
  [SaviyntFindingKind.Added]: { text: 'saviynt.finding.added', outcome: 'saviynt.outcome.added', tone: UiTone.Success },
  [SaviyntFindingKind.EndDateChanged]: { text: 'saviynt.finding.endDateChanged', outcome: 'saviynt.outcome.updated', tone: UiTone.Info },
};

export const RECONCILE_RUN_KIND: Record<SaviyntRunKind, TranslationKey> = {
  [SaviyntRunKind.Sync]: 'saviynt.kind.sync',
  [SaviyntRunKind.Reconcile]: 'saviynt.kind.reconcile',
  [SaviyntRunKind.Birthright]: 'saviynt.kind.birthright',
};
