import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import { InterimCheckId } from '../enums/interim-check-id.enum';

/** What each passed B-06 check tells the approver (an item is submitted only when every check passes). */
export const INTERIM_CHECK_TEXT: Record<InterimCheckId, LocalText> = {
  [InterimCheckId.Population]: { en: 'The role is for staff, and the person is staff', ar: 'الدور مخصص للموظفين، والشخص موظف' },
  [InterimCheckId.ScopeType]: { en: 'The scope type is allowed for the role', ar: 'نوع النطاق مسموح لهذا الدور' },
  [InterimCheckId.Conflicts]: { en: 'No conflict with the roles the person holds', ar: 'لا تعارض مع أدوار الشخص الحالية' },
  [InterimCheckId.EndDate]: { en: 'End date set, no later than the planned identity governance date', ar: 'تاريخ الانتهاء محدد ولا يتجاوز موعد الانتقال إلى نظام إدارة الهويات' },
};
