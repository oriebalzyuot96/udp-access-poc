/** How the actor acted: as themself, for an establishment, for a customer at a service centre, or in an emergency (AS-AUD-05). */
export enum AuditMode {
  Self = 'self',
  ActingFor = 'acting-for',
  Assisted = 'assisted',
  Emergency = 'emergency',
}
