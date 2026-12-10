/**
 * Sample external accounts (FRS UC-04, UC-08; IAM UT-09). The foreign-partner exception is not yet approved by ADAFSA;
 * these rows show how it would work if it is.
 */
export const PARTNER_REGISTRATIONS: { id: string; company: string; email: string; evidence: string; submitted: string }[] = [
  { id: 'FP-0012', company: 'Nordic Feed AB', email: 'export@nordicfeed.example', evidence: 'Trade licence 556677-1234', submitted: '2026-12-06' },
  { id: 'FP-0013', company: 'Anatolia Livestock Ltd', email: 'ops@anatolia.example', evidence: 'Export registration TR-88412', submitted: '2026-12-08' },
];

export const SUPPLIER_ENGINEERS: { id: string; name: string; supplier: string; sponsorId: string; assignment: string; evidence: string; end: string }[] = [
  { id: 'SE-101', name: 'Daniel Ortiz', supplier: 'Gulf Systems Integration', sponsorId: 'p-noura', assignment: 'PO-2026-0441 · identity governance connector', evidence: 'Clearance CL-7781', end: '2026-12-31' },
  { id: 'SE-102', name: 'Priya Raman', supplier: 'Gulf Systems Integration', sponsorId: 'p-noura', assignment: 'PO-2026-0398 · data migration', evidence: 'Clearance CL-7702', end: '2026-12-05' },
];
