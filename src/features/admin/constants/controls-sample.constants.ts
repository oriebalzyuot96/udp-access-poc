/**
 * Sample control data from Saviynt and the rule owners (UM-FR-048, UM-FR-050, IAM AC-05). The proof of concept has no
 * Saviynt connection, so these are marked as samples on screen.
 */
export const CONFLICT_RULE_META: Record<string, { ownerId: string; version: number; approvedAt: string }> = {
  'AH-SOD-01': { ownerId: 'p-khalid', version: 2, approvedAt: '2026-09-02' },
};

export const CONFLICT_EXCEPTIONS: { id: string; ruleId: string; personId: string; reason: { en: string; ar: string }; approvedBy: string; until: string }[] = [
  { id: 'EX-07', ruleId: 'AH-SOD-01', personId: 'p-shamma', reason: { en: 'Only vet on duty in Al Dhafra during the outbreak', ar: 'الطبيبة البيطرية الوحيدة المناوبة في الظفرة خلال تفشي المرض' }, approvedBy: 'p-khalid', until: '2026-12-31' },
];

export const SAVIYNT_SOD_REFUSALS: { id: string; at: string; personId: string; requested: string; held: string; ruleId: string }[] = [
  { id: 'SV-REQ-5521', at: '2026-12-04T10:20:00+04:00', personId: 'p-omar', requested: 'r-ah-approver', held: 'r-ah-officer', ruleId: 'AH-SOD-01' },
];

export const REVIEW_CAMPAIGNS: { id: string; name: { en: string; ar: string }; reviewerId: string; due: string; total: number; kept: number; removed: number; open: number }[] = [
  { id: 'CMP-2026-Q4-AH', name: { en: 'Animal Health roles, Q4 2026', ar: 'أدوار الصحة الحيوانية، الربع الرابع 2026' }, reviewerId: 'p-khalid', due: '2026-12-20', total: 14, kept: 9, removed: 2, open: 3 },
  { id: 'CMP-2026-Q4-PLT', name: { en: 'Platform admin roles, Q4 2026', ar: 'أدوار إدارة المنصة، الربع الرابع 2026' }, reviewerId: 'p-noura', due: '2026-12-15', total: 5, kept: 5, removed: 0, open: 0 },
];
