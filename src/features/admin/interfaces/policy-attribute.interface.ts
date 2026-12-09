import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import type { PolicyAttributeKind } from '../enums/policy-attribute-kind.enum';
import type { PolicyAttributeSource } from '../enums/policy-attribute-source.enum';

/** An attribute a condition may use. Only registered attributes can be picked (B.6.14). */
export interface PolicyAttribute {
  key: string;
  source: PolicyAttributeSource;
  kind: PolicyAttributeKind;
  /** The service can turn it into a query filter, so a list or search permission may use it (AS-DEC-07). */
  filterable: boolean;
  description: TranslationKey;
}
