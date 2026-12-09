import { ShareBasis } from '../enums/share-basis.enum';
import type { DataShare } from '../interfaces/data-share.interface';

/** Sample shares so FR-DP-06 can be seen: one on a recorded legal basis, one on the customer’s consent. */
export const DATA_SHARES: DataShare[] = [
  { id: 'SH-1', partner: { en: 'TAMM', ar: 'TAMM' }, data: { en: 'Profile and application status', ar: 'الملف وحالة الطلبات' }, basis: ShareBasis.Consent, reference: '2026-10-02' },
  { id: 'SH-2', partner: { en: 'A federal authority (sample)', ar: 'جهة اتحادية (عيّنة)' }, data: { en: 'Vaccination records of your farms', ar: 'سجلات تطعيم مزارعك' }, basis: ShareBasis.LegalBasis, reference: 'LB-AH-03' },
];
