import type { SrsMention } from '../interfaces/srs-mention.interface';

/** Where SRS-SS-IAMAUTH rev 2.2 speaks about TAMM (page numbers of the PDF). */
export const TAMM_MENTIONS: SrsMention[] = [
  { ref: 'DR-06', page: 10, text: 'tamm.srs.dr06' },
  { ref: '§4.4', page: 26, text: 'tamm.srs.s44' },
  { ref: 'FR-CU-01', page: 33, text: 'tamm.srs.frcu01' },
  { ref: 'FR-S2S-07', page: 34, text: 'tamm.srs.frs2s07' },
  { ref: 'AC-14', page: 45, text: 'tamm.srs.ac14' },
];

/** TAMM's real sign-in page, linked only as a reference (outside the POC). */
export const TAMM_LOGIN_URL = 'https://www.tamm.abudhabi/en/login';
