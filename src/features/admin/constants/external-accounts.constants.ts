/**
 * Sample external accounts (FRS UC-04, UC-08; IAM UT-09). The foreign-partner exception is not yet approved by ADAFSA;
 * these rows show how it would work if it is.
 */
export const PARTNER_REGISTRATIONS: { id: string; company: string; country: { en: string; ar: string }; email: string; evidence: string; submitted: string }[] = [
  { id: 'FP-0012', company: 'Nordic Feed AB', country: { en: 'Sweden', ar: 'السويد' }, email: 'export@nordicfeed.example', evidence: 'Trade licence 556677-1234', submitted: '2026-12-06' },
  { id: 'FP-0013', company: 'Anatolia Livestock Ltd', country: { en: 'Türkiye', ar: 'تركيا' }, email: 'ops@anatolia.example', evidence: 'Export registration TR-88412', submitted: '2026-12-08' },
];

export const PARTNER_SERVICES = ['lic:permit:read', 'lic:permit:submit'];

export const SUPPLIER_ENGINEERS: { id: string; name: string; supplier: string; sponsorId: string; assignment: string; evidence: string; end: string }[] = [
  { id: 'SE-101', name: 'Daniel Ortiz', supplier: 'Gulf Systems Integration', sponsorId: 'p-noura', assignment: 'PO-2026-0441 · Saviynt connector', evidence: 'Clearance CL-7781', end: '2026-12-31' },
  { id: 'SE-102', name: 'Priya Raman', supplier: 'Gulf Systems Integration', sponsorId: 'p-noura', assignment: 'PO-2026-0398 · data migration', evidence: 'Clearance CL-7702', end: '2026-12-05' },
];

/** UC-08: an extension may not go beyond this many days at a time; there is no automatic renewal. */
export const SUPPLIER_MAX_EXTENSION_DAYS = 90;
