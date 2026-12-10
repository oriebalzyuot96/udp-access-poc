import { REGION_LABEL } from '../../../core/authz/constants/labels.constants';
import { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import type { Scope } from '../../../core/data/interfaces/scope.interface';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** FR-AZ-03: a scope in words: own unit, regions, sector or everywhere. */
export function scopeText(scope: Scope, t: (key: TranslationKey) => string, separator: string): string {
  switch (scope.kind) {
    case ScopeKind.Everywhere: return t('scope.everywhere');
    case ScopeKind.Sector: return t('scope.sector');
    case ScopeKind.OrgUnit: return t('scope.orgUnit');
    case ScopeKind.Region: return scope.regions.map((r) => t(REGION_LABEL[r])).join(separator);
  }
}
