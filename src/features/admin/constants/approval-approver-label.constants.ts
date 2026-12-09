import { ApproverKind } from '../../../core/data/enums/approver-kind.enum';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** Who acts on a step; {domain} is filled with the step's domain. */
export const APPROVAL_APPROVER_LABEL: Record<ApproverKind, TranslationKey> = {
  [ApproverKind.DomainAdmin]: 'approval.approver.domain-admin',
  [ApproverKind.DomainOwner]: 'approval.approver.domain-owner',
  [ApproverKind.InfoSec]: 'approval.approver.information-security',
  [ApproverKind.PlatformAdmin]: 'approval.approver.platform-admin',
};
