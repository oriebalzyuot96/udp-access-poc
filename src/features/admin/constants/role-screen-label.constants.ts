import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';

/** Names of the screens a task opens (tasks.json "screens"). An unknown screen shows its id. */
export const ROLE_SCREEN_LABEL: Record<string, TranslationKey> = {
  'farm-list': 'builder.screen.farm-list',
  'farm-detail': 'builder.screen.farm-detail',
  'vaccination-form': 'builder.screen.vaccination-form',
  'vaccination-review': 'builder.screen.vaccination-review',
  'my-farms': 'builder.screen.my-farms',
  'farm-edit': 'builder.screen.farm-edit',
  'farm-transfer': 'builder.screen.farm-transfer',
  'permit-form': 'builder.screen.permit-form',
  'permit-review': 'builder.screen.permit-review',
  'inspection-detail': 'builder.screen.inspection-detail',
  'inspection-form': 'builder.screen.inspection-form',
  roles: 'builder.screen.roles',
  'role-builder': 'builder.screen.role-builder',
  approvals: 'builder.screen.approvals',
  'approval-detail': 'builder.screen.approval-detail',
  'farm-report': 'builder.screen.farm-report',
};
