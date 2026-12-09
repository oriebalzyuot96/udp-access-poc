import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { ScopeKind } from '../../../core/data/enums/scope-kind.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import type { RoleTemplateId } from '../enums/role-template-id.enum';

/** A template role: which of the domain's tasks it picks, by the verb in the task id. */
export interface RoleTemplate {
  id: RoleTemplateId;
  label: TranslationKey;
  /** The role name it starts with, after the domain's short name. */
  name: LocalText;
  /** Task ids of the domain that contain one of these words are picked. */
  verbs: string[];
  /** Platform tasks it adds (role management for the Domain Administrator). */
  platformTasks: string[];
  /** Adds the domain's read permissions directly, with a reason (Reviewer). */
  directReads: boolean;
  scopeTypes: ScopeKind[];
}
