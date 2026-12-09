/** An authorised administrator suspended a person’s access; restoring removes it (FRS-UDP-UM UM-FR-011). */
export interface Suspension {
  personId: string;
  actorId: string;
  at: string;
  reason: string;
}
