import type { Domain } from '../../../core/data/enums/domain.enum';
import type { RecordStatus } from '../../../core/data/enums/record-status.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { PolicyEffect } from '../enums/policy-effect.enum';
import type { PolicyStatus } from '../enums/policy-status.enum';
import type { PolicyConditionGroup } from './policy-condition-group.interface';
import type { PolicyTestCase } from './policy-test-case.interface';

/** One version of a policy as public/data/{en,ar}/policies.json holds it (SRS-SS-AUTHZ B.4). */
export interface PolicyDefinition {
  /** Domain prefix and number, e.g. AH-SOD-01. Each change is a new version under the same id. */
  id: string;
  version: number;
  name: LocalText;
  domain: Domain;
  /** One or more permissions of the same domain. */
  appliesTo: string[];
  effect: PolicyEffect;
  groups: PolicyConditionGroup[];
  /** The denial message shown to the user, with what to do next. */
  message: LocalText;
  tests: PolicyTestCase[];
  status: PolicyStatus;
  updatedAt: string;
  updatedBy: string | null;
  /** Older fields the decision engine (decide.service) reads; only the first policies carry them. */
  permission?: string;
  requiresStatus?: RecordStatus;
}
